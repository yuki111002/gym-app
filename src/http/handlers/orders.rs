use std::collections::{BTreeMap, HashMap, HashSet};

use laravel::auth::Authenticated;
use laravel::db;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::Serialize;

use crate::http::handlers::cart::{self, CartEntry};
use crate::models::{Order, OrderItem, Product, User};

#[laravel::input]
pub struct CheckoutLineInput {
    #[validate(required)]
    pub product_id: u64,
    #[validate(required, min_value(1))]
    pub quantity: i32,
}

#[laravel::input]
#[validate(authenticated)]
pub struct CheckoutInput {
    #[serde(default)]
    pub items: Vec<CheckoutLineInput>,
}

#[derive(Serialize)]
pub struct OrderLineSummary {
    pub id: u64,
    pub product_id: u64,
    pub product_name: String,
    pub variant: Option<String>,
    pub quantity: i32,
    pub unit_price_cents: i32,
    pub line_total_cents: i32,
}

#[derive(Serialize)]
pub struct MemberOrderSummary {
    pub id: u64,
    pub total_cents: i32,
    pub status: String,
    pub created_at: Timestamp,
    pub items: Vec<OrderLineSummary>,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let orders = Order::query()
        .filter(Order::user_id.eq(user.id))
        .order_by(Order::created_at.desc())
        .order_by(Order::id.desc())
        .get()
        .await?;

    let order_ids: Vec<u64> = orders.iter().map(|order| order.id).collect();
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

    let orders: Vec<MemberOrderSummary> = orders
        .into_iter()
        .map(|order| MemberOrderSummary {
            id: order.id,
            total_cents: order.total_cents,
            status: order.status,
            created_at: order.created_at,
            items: items_by_order.remove(&order.id).unwrap_or_default(),
        })
        .collect();

    Ok(inertia::render("Orders/Index", props! { orders }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    session: Session,
    Valid(form): Valid<CheckoutInput>,
) -> laravel::Result<Redirect> {
    let raw_entries: Vec<CartEntry> = if form.items.is_empty() {
        cart::read_cart(&session)
    } else {
        form.items
            .into_iter()
            .map(|item| CartEntry {
                product_id: item.product_id,
                quantity: item.quantity,
            })
            .collect()
    };

    if raw_entries.is_empty() {
        invalid!(cart => "Your cart is empty.");
    }

    // Consolidate and sort by product_id for deterministic row-lock ordering.
    let mut quantities: BTreeMap<u64, i32> = BTreeMap::new();
    for entry in raw_entries {
        if entry.quantity <= 0 {
            invalid!(cart => "Item quantities must be at least 1.");
        }
        *quantities.entry(entry.product_id).or_insert(0) += entry.quantity;
    }

    db::transaction(async |_| {
        let mut prepared_lines: Vec<(u64, i32, i32)> = Vec::with_capacity(quantities.len());
        let mut total_cents = 0i32;

        for (&product_id, &quantity) in &quantities {
            let Some(mut product) = Product::query()
                .filter(Product::id.eq(product_id))
                .lock_for_update()
                .first()
                .await?
            else {
                invalid!(cart => format!("Product #{product_id} could not be found."));
            };

            if !product.is_active {
                invalid!(cart => format!("{} is no longer available.", product.name));
            }

            if product.stock < quantity {
                invalid!(cart => format!(
                    "Insufficient stock for {} (requested {}, {} left).",
                    product.name, quantity, product.stock
                ));
            }

            let new_stock = product.stock - quantity;
            update!(product { stock: new_stock }).await?;

            let Some(line_total) = product.price_cents.checked_mul(quantity) else {
                invalid!(cart => "Order total exceeds supported limit.");
            };
            let Some(next_total) = total_cents.checked_add(line_total) else {
                invalid!(cart => "Order total exceeds supported limit.");
            };
            total_cents = next_total;

            prepared_lines.push((product.id, quantity, product.price_cents));
        }

        let order = create!(Order {
            user_id: user.id,
            total_cents: total_cents,
            status: "pending",
        })
        .await?;

        for (product_id, quantity, unit_price_cents) in prepared_lines {
            create!(OrderItem {
                order_id: order.id,
                product_id: product_id,
                quantity: quantity,
                unit_price_cents: unit_price_cents,
            })
            .await?;
        }

        Ok(())
    })
    .await?;

    cart::clear_cart(&session);

    Ok(redirect!(index).with("status", "Order placed! Pay at the front desk to complete pickup."))
}
