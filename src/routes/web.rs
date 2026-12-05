use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

use crate::http::handlers::{
    attendance, auth, dashboard, packages, personnel_attendance, personnel_dashboard, personnel_subscriptions,
    subscriptions, welcome,
};
use crate::http::middleware::ensure_role;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", auth::show_login);
        route.post("/login", auth::login);
        route.get("/register", auth::show_register);
        route.post("/register", auth::register);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", auth::logout);
        route.get("/dashboard", dashboard::show);
        route.get("/packages", packages::index);
        route
            .post("/subscriptions", subscriptions::store)
            .middleware(ensure_role("member"));
        route.get("/attendance/scan", attendance::show);
        route
            .post("/attendance/check-in", attendance::store)
            .middleware(ensure_role("member"));

        route
            .prefix("/personnel")
            .middleware(ensure_role("personnel"))
            .group(|route| {
                route.get("/dashboard", personnel_dashboard::show);
                route.get("/clients", personnel_dashboard::clients);
                route.patch("/subscriptions/{subscription}", personnel_subscriptions::update);
                route.get("/attendance", personnel_attendance::index);
            });
    });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
