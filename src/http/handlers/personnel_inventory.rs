use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Product, User};

#[laravel::query]
pub struct InventoryFilters {
    pub category: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateInventoryInput {
    #[validate(required, min_value(0))]
    pub stock: i32,
    #[serde(default)]
    pub is_active: bool,
}

#[derive(Serialize)]
pub struct InventoryCounts {
    pub all: usize,
    pub merch: usize,
    pub supplement: usize,
}

#[derive(Serialize)]
pub struct AppliedInventoryFilters {
    pub category: String,
}

pub async fn index(
    Authenticated(_user): Authenticated<User>,
    Query(filters): Query<InventoryFilters>,
) -> laravel::Result<Page> {
    let all_products = Product::query()
        .order_by(Product::category)
        .order_by(Product::name)
        .order_by(Product::id)
        .get()
        .await?;

    let counts = InventoryCounts {
        all: all_products.len(),
        merch: all_products.iter().filter(|p| p.category == "merch").count(),
        supplement: all_products.iter().filter(|p| p.category == "supplement").count(),
    };

    let category = match filters.category.as_deref() {
        Some("merch") => "merch",
        Some("supplement") => "supplement",
        _ => "all",
    };

    let products: Vec<Product> = all_products
        .into_iter()
        .filter(|product| category == "all" || product.category == category)
        .collect();

    let filters = AppliedInventoryFilters {
        category: category.to_string(),
    };

    Ok(inertia::render(
        "Personnel/Inventory",
        props! { products, counts, filters },
    ))
}

pub async fn update(mut product: Product, Valid(form): Valid<UpdateInventoryInput>) -> laravel::Result<Redirect> {
    update!(product {
        stock: form.stock,
        is_active: form.is_active,
    })
    .await?;

    Ok(Redirect::back().with("status", format!("Updated inventory for {}.", product.name)))
}
