use laravel::auth::Authenticated;
use laravel::inertia::{self, Page};

use crate::models::User;

pub async fn show(Authenticated(_user): Authenticated<User>) -> Page {
    inertia::render("Dashboard/Personnel", ())
}
