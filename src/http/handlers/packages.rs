use laravel::auth::Authenticated;
use laravel::inertia::{self, props};
use laravel::prelude::*;

use crate::http::handlers::{dashboard, personnel_dashboard};
use crate::models::{ServicePackage, User};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Response> {
    if user.is_personnel() {
        return Ok(redirect!(personnel_dashboard::show).into_response());
    }

    let packages = ServicePackage::query()
        .filter(ServicePackage::is_active.eq(true))
        .order_by(ServicePackage::package_type)
        .order_by(ServicePackage::price_cents)
        .order_by(ServicePackage::id)
        .get()
        .await?;

    let subscription = dashboard::latest_member_subscription(user.id).await?;

    Ok(inertia::render("Packages/Index", props! { packages, subscription }).into_response())
}
