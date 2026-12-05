use laravel::auth::Authenticated;
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::http::handlers::dashboard;
use crate::models::{ServicePackage, Subscription, User};

#[laravel::input]
#[validate(authenticated)]
pub struct StoreSubscription {
    #[validate(required, exists(ServicePackage::id))]
    pub service_package_id: u64,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreSubscription>,
) -> laravel::Result<Redirect> {
    let package = ServicePackage::find_or_fail(form.service_package_id).await?;

    if !package.is_active {
        invalid!(service_package_id => "This package is no longer available.");
    }

    create!(Subscription {
        user_id: user.id,
        service_package_id: package.id,
        status: "pending",
    })
    .await?;

    Ok(redirect!(dashboard::show).with(
        "status",
        "Subscription request submitted and is pending personnel approval.",
    ))
}
