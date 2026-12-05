use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::{Deserialize, Serialize};

use crate::models::{Product, User};

const CART_SESSION_KEY: &str = "cart";

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct CartEntry {
    pub product_id: u64,
    pub quantity: i32,
}

#[derive(Serialize)]
pub struct CartLineItem {
    pub product_id: u64,
    pub name: String,
    pub category: String,
    pub variant: Option<String>,
    pub unit_price_cents: i32,
    pub quantity: i32,
    pub stock: i32,
    pub line_total_cents: i32,
}

#[laravel::input]
#[validate(authenticated)]
pub struct AddToCartInput {
    #[validate(required, exists(Product::id))]
    pub product_id: u64,
    #[validate(required, min_value(1))]
    pub quantity: i32,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateCartItemInput {
    #[validate(required, min_value(0))]
    pub quantity: i32,
}

pub fn read_cart(session: &Session) -> Vec<CartEntry> {
    session.get::<Vec<CartEntry>>(CART_SESSION_KEY).unwrap_or_default()
}

pub fn write_cart(session: &Session, entries: &[CartEntry]) {
    if entries.is_empty() {
        session.forget(CART_SESSION_KEY);
    } else {
        session.put(CART_SESSION_KEY, entries);
    }
}

pub fn clear_cart(session: &Session) {
    session.forget(CART_SESSION_KEY);
}

pub fn cart_count(session: &Session) -> i32 {
    read_cart(session).iter().map(|entry| entry.quantity).sum()
}

pub async fn show(Authenticated(_user): Authenticated<User>, session: Session) -> laravel::Result<Page> {
    let entries = read_cart(&session);
    let ids: Vec<u64> = entries.iter().map(|entry| entry.product_id).collect();

    let products: HashMap<u64, Product> = if ids.is_empty() {
        HashMap::new()
    } else {
        Product::find_many(ids)
            .await?
            .into_iter()
            .filter(|product| product.is_active)
            .map(|product| (product.id, product))
            .collect()
    };

    let mut items = Vec::new();
    let mut total_cents = 0i32;

    for entry in entries {
        if let Some(product) = products.get(&entry.product_id) {
            let line_total_cents = product.price_cents.saturating_mul(entry.quantity);
            total_cents = total_cents.saturating_add(line_total_cents);

            items.push(CartLineItem {
                product_id: product.id,
                name: product.name.clone(),
                category: product.category.clone(),
                variant: product.variant.clone(),
                unit_price_cents: product.price_cents,
                quantity: entry.quantity,
                stock: product.stock,
                line_total_cents,
            });
        }
    }

    Ok(inertia::render("Store/Cart", props! { items, total_cents }))
}

pub async fn store(
    Authenticated(_user): Authenticated<User>,
    session: Session,
    Valid(form): Valid<AddToCartInput>,
) -> laravel::Result<Redirect> {
    let product = Product::find_or_fail(form.product_id).await?;

    if !product.is_active {
        invalid!(product_id => "This product is currently unavailable.");
    }

    let mut entries = read_cart(&session);
    let current_qty = entries
        .iter()
        .find(|entry| entry.product_id == product.id)
        .map_or(0, |entry| entry.quantity);

    let next_qty = current_qty.saturating_add(form.quantity);
    if next_qty > product.stock {
        invalid!(quantity => format!("Only {} left in stock for {}.", product.stock, product.name));
    }

    if let Some(existing) = entries.iter_mut().find(|entry| entry.product_id == product.id) {
        existing.quantity = next_qty;
    } else {
        entries.push(CartEntry {
            product_id: product.id,
            quantity: next_qty,
        });
    }

    write_cart(&session, &entries);

    Ok(Redirect::back().with("status", format!("Added {} to your cart.", product.name)))
}

pub async fn update(
    Authenticated(_user): Authenticated<User>,
    session: Session,
    product: Product,
    Valid(form): Valid<UpdateCartItemInput>,
) -> laravel::Result<Redirect> {
    let mut entries = read_cart(&session);

    if form.quantity == 0 {
        entries.retain(|entry| entry.product_id != product.id);
        write_cart(&session, &entries);
        return Ok(Redirect::back().with("status", format!("Removed {} from your cart.", product.name)));
    }

    if !product.is_active || form.quantity > product.stock {
        invalid!(quantity => format!("Only {} left in stock for {}.", product.stock, product.name));
    }

    if let Some(existing) = entries.iter_mut().find(|entry| entry.product_id == product.id) {
        existing.quantity = form.quantity;
    } else {
        entries.push(CartEntry {
            product_id: product.id,
            quantity: form.quantity,
        });
    }

    write_cart(&session, &entries);

    Ok(Redirect::back().with("status", "Cart updated."))
}

pub async fn destroy(
    Authenticated(_user): Authenticated<User>,
    session: Session,
    product: Product,
) -> laravel::Result<Redirect> {
    let mut entries = read_cart(&session);
    entries.retain(|entry| entry.product_id != product.id);
    write_cart(&session, &entries);

    Ok(Redirect::back().with("status", format!("Removed {} from your cart.", product.name)))
}
