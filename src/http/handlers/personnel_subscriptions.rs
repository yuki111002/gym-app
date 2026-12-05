use laravel::model::update;
use laravel::prelude::*;

use crate::models::{ServicePackage, Subscription};

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateSubscriptionStatus {
    #[validate(required, one_of("active", "expired"))]
    pub status: String,
}

pub async fn update(
    mut subscription: Subscription,
    Valid(form): Valid<UpdateSubscriptionStatus>,
) -> laravel::Result<Redirect> {
    if form.status == "active" {
        let package = ServicePackage::find_or_fail(subscription.service_package_id).await?;
        let now = laravel::now();
        let starts_at = now.timestamp();
        let ends_at = now.plus(package.duration_days.days()).timestamp();

        update!(subscription {
            status: "active",
            starts_at: starts_at,
            ends_at: ends_at,
        })
        .await?;

        return Ok(Redirect::back().with("status", "Subscription approved and activated."));
    }

    update!(subscription { status: "expired" }).await?;

    Ok(Redirect::back().with("status", "Subscription marked as expired."))
}
