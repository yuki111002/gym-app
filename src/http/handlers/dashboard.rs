use laravel::auth::Authenticated;
use laravel::inertia::{self, props};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::http::handlers::personnel_dashboard;
use crate::models::{ServicePackage, Subscription, User};

#[derive(Serialize)]
pub struct MemberSubscriptionSummary {
    pub id: u64,
    pub status: String,
    pub package_name: String,
    pub package_type: String,
    pub duration_days: i32,
    pub price_cents: i32,
    pub starts_at: Option<Timestamp>,
    pub ends_at: Option<Timestamp>,
}

pub async fn latest_member_subscription(user_id: u64) -> laravel::Result<Option<MemberSubscriptionSummary>> {
    let Some(subscription) = Subscription::query()
        .filter(Subscription::user_id.eq(user_id))
        .order_by(Subscription::created_at.desc())
        .order_by(Subscription::id.desc())
        .first()
        .await?
    else {
        return Ok(None);
    };

    let package = ServicePackage::find(subscription.service_package_id).await?;

    Ok(Some(MemberSubscriptionSummary {
        id: subscription.id,
        status: subscription.status,
        package_name: package
            .as_ref()
            .map_or_else(|| "Package".to_string(), |p| p.name.clone()),
        package_type: package
            .as_ref()
            .map_or_else(|| "membership".to_string(), |p| p.package_type.clone()),
        duration_days: package.as_ref().map_or(0, |p| p.duration_days),
        price_cents: package.as_ref().map_or(0, |p| p.price_cents),
        starts_at: subscription.starts_at,
        ends_at: subscription.ends_at,
    }))
}

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Response> {
    if user.is_personnel() {
        return Ok(redirect!(personnel_dashboard::show).into_response());
    }

    let subscription = latest_member_subscription(user.id).await?;

    Ok(inertia::render("Dashboard/Member", props! { subscription }).into_response())
}
