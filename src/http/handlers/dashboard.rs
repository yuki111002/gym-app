use laravel::auth::Authenticated;
use laravel::inertia;
use laravel::prelude::*;

use crate::http::handlers::personnel_dashboard;
use crate::models::User;

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> Response {
    if user.is_personnel() {
        return redirect!(personnel_dashboard::show).into_response();
    }

    inertia::render("Dashboard/Member", ()).into_response()
}
