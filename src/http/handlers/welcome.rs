use laravel::inertia::{self, Page, props};

use crate::models::{Product, ServicePackage};

const FEATURED_LIMIT: u64 = 6;

pub async fn show() -> laravel::Result<Page> {
    let products = Product::query()
        .filter(Product::is_active.eq(true))
        .order_by(Product::category)
        .order_by(Product::name)
        .order_by(Product::id)
        .limit(FEATURED_LIMIT)
        .get()
        .await?;

    let packages = ServicePackage::query()
        .filter(ServicePackage::is_active.eq(true))
        .order_by(ServicePackage::package_type)
        .order_by(ServicePackage::price_cents)
        .order_by(ServicePackage::id)
        .limit(FEATURED_LIMIT)
        .get()
        .await?;

    Ok(inertia::render("Welcome", props! { products, packages }))
}
