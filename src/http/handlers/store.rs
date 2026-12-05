use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::http::handlers::cart;
use crate::models::Product;

#[laravel::query]
pub struct StoreFilters {
    pub category: Option<String>,
}

#[derive(Serialize)]
pub struct CategoryCounts {
    pub all: usize,
    pub merch: usize,
    pub supplement: usize,
}

#[derive(Serialize)]
pub struct AppliedStoreFilters {
    pub category: String,
}

pub async fn products(session: Session, filters: Query<StoreFilters>) -> laravel::Result<Page> {
    index(session, filters).await
}

pub async fn index(session: Session, Query(filters): Query<StoreFilters>) -> laravel::Result<Page> {
    let all_products = Product::query()
        .filter(Product::is_active.eq(true))
        .order_by(Product::category)
        .order_by(Product::name)
        .order_by(Product::id)
        .get()
        .await?;

    let counts = CategoryCounts {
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

    let cart_count = cart::cart_count(&session);
    let filters = AppliedStoreFilters {
        category: category.to_string(),
    };

    Ok(inertia::render(
        "Store/Index",
        props! { products, counts, filters, cart_count },
    ))
}
