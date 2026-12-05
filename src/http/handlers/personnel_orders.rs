use std::collections::{HashMap, HashSet};

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::http::handlers::orders::OrderLineSummary;
use crate::models::{Order, OrderItem, Product, User};

#[laravel::query]
pub struct OrderFilters {
    pub status: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateOrderStatusInput {
    #[validate(required, one_of("pending", "paid", "picked_up", "cancelled"))]
    pub status: String,
}

#[derive(Serialize)]
pub struct PersonnelOrderRow {
    pub id: u64,
    pub user_id: u64,
    pub member_name: String,
    pub member_email: String,
    pub total_cents: i32,
    pub status: String,
    pub created_at: Timestamp,
    pub items: Vec<OrderLineSummary>,
}

#[derive(Serialize)]
pub struct OrderStatusCounts {
    pub all: usize,
    pub pending: usize,
    pub paid: usize,
    pub picked_up: usize,
    pub cancelled: usize,
}

#[derive(Serialize)]
pub struct AppliedOrderFilters {
    pub status: String,
}

pub async fn index(
    Authenticated(_user): Authenticated<User>,
    Query(filters): Query<OrderFilters>,
) -> laravel::Result<Page> {
    let raw_orders = Order::query()
        .order_by(Order::created_at.desc())
        .order_by(Order::id.desc())
        .limit(200)
        .get()
        .await?;

    let order_ids: Vec<u64> = raw_orders.iter().map(|order| order.id).collect();
    let user_ids: Vec<u64> = raw_orders
        .iter()
        .map(|order| order.user_id)
        .collect::<HashSet<_>>()
        .into_iter()
        .collect();

    let order_items = if order_ids.is_empty() {
        Vec::new()
    } else {
        OrderItem::query()
            .filter(OrderItem::order_id.is_in(order_ids))
            .order_by(OrderItem::id)
            .get()
            .await?
    };

    let product_ids: Vec<u64> = order_items
        .iter()
        .map(|item| item.product_id)
        .collect::<HashSet<_>>()
        .into_iter()
        .collect();

    let users: HashMap<u64, User> = if user_ids.is_empty() {
        HashMap::new()
    } else {
        User::find_many(user_ids)
            .await?
            .into_iter()
            .map(|user| (user.id, user))
            .collect()
    };

    let products: HashMap<u64, Product> = if product_ids.is_empty() {
        HashMap::new()
    } else {
        Product::find_many(product_ids)
            .await?
            .into_iter()
            .map(|product| (product.id, product))
            .collect()
    };

    let mut items_by_order: HashMap<u64, Vec<OrderLineSummary>> = HashMap::new();
    for item in order_items {
        let product = products.get(&item.product_id);
        items_by_order.entry(item.order_id).or_default().push(OrderLineSummary {
            id: item.id,
            product_id: item.product_id,
            product_name: product.map_or_else(|| format!("Product #{}", item.product_id), |p| p.name.clone()),
            variant: product.and_then(|p| p.variant.clone()),
            quantity: item.quantity,
            unit_price_cents: item.unit_price_cents,
            line_total_cents: item.unit_price_cents.saturating_mul(item.quantity),
        });
    }

    let all_rows: Vec<PersonnelOrderRow> = raw_orders
        .into_iter()
        .map(|order| {
            let member = users.get(&order.user_id);
            PersonnelOrderRow {
                id: order.id,
                user_id: order.user_id,
                member_name: member.map_or_else(|| format!("Member #{}", order.user_id), |u| u.name.clone()),
                member_email: member.map_or_else(String::new, |u| u.email.clone()),
                total_cents: order.total_cents,
                status: order.status,
                created_at: order.created_at,
                items: items_by_order.remove(&order.id).unwrap_or_default(),
            }
        })
        .collect();

    let counts = OrderStatusCounts {
        all: all_rows.len(),
        pending: all_rows.iter().filter(|row| row.status == "pending").count(),
        paid: all_rows.iter().filter(|row| row.status == "paid").count(),
        picked_up: all_rows.iter().filter(|row| row.status == "picked_up").count(),
        cancelled: all_rows.iter().filter(|row| row.status == "cancelled").count(),
    };

    let status_filter = match filters.status.as_deref() {
        Some("pending") => "pending",
        Some("paid") => "paid",
        Some("picked_up") => "picked_up",
        Some("cancelled") => "cancelled",
        _ => "all",
    };

    let orders: Vec<PersonnelOrderRow> = all_rows
        .into_iter()
        .filter(|row| status_filter == "all" || row.status == status_filter)
        .collect();

    let filters = AppliedOrderFilters {
        status: status_filter.to_string(),
    };

    Ok(inertia::render("Personnel/Orders", props! { orders, counts, filters }))
}

pub async fn update(mut order: Order, Valid(form): Valid<UpdateOrderStatusInput>) -> laravel::Result<Redirect> {
    update!(order { status: &form.status }).await?;

    Ok(Redirect::back().with("status", format!("Order #{} updated to {}.", order.id, form.status)))
}
