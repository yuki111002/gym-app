use app::models::User;
use laravel::model::create;
use laravel::testing::prelude::*;
use serde_json::Value;

#[laravel::test]
async fn guests_can_view_login_and_register_pages(app: Application) {
    app.get("/login")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Auth/Login")
        .equals("auth.user", Value::Null);

    app.get("/register")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Auth/Register")
        .equals("auth.user", Value::Null);
}

#[laravel::test]
async fn new_signups_default_to_member_role_and_redirect_to_member_dashboard(app: Application) -> laravel::Result<()> {
    let response = app
        .post("/register")
        .form([
            ("name", "Alex Rivera"),
            ("email", "Alex@GymBro.test"),
            ("password", "strong-password-123"),
            ("password_confirmation", "strong-password-123"),
            ("role", "personnel"),
        ])
        .await;

    response.assert_redirect_to("/dashboard").assert_authenticated();

    let user = User::first_where(User::email.eq("alex@gymbro.test"))
        .await?
        .expect("registered user should exist");
    assert_eq!(user.name, "Alex Rivera");
    assert_eq!(user.role, "member");

    Ok(())
}

#[laravel::test]
async fn member_login_redirects_to_member_dashboard_and_shares_role_prop(app: Application) -> laravel::Result<()> {
    let member = create!(User::factory() {
        password: "password",
    })
    .await?;

    let response = app
        .post("/login")
        .form([("email", member.email.as_str()), ("password", "password")])
        .await;

    response
        .assert_redirect_to("/dashboard")
        .assert_authenticated_as(&member);

    app.get("/dashboard")
        .with_cookies_from(&response)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard/Member")
        .equals("auth.user.id", member.id)
        .equals("auth.user.name", member.name.as_str())
        .equals("auth.user.email", member.email.as_str())
        .equals("auth.user.role", "member")
        .missing("auth.user.password")
        .missing("auth.user.remember_token");

    Ok(())
}

#[laravel::test]
async fn personnel_login_redirects_to_personnel_dashboard_and_shares_role_prop(
    app: Application,
) -> laravel::Result<()> {
    let staff = create!(User::factory().personnel() {
        password: "password",
    })
    .await?;

    let response = app
        .post("/login")
        .form([("email", staff.email.as_str()), ("password", "password")])
        .await;

    response
        .assert_redirect_to("/personnel/dashboard")
        .assert_authenticated_as(&staff);

    app.get("/personnel/dashboard")
        .with_cookies_from(&response)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard/Personnel")
        .equals("auth.user.id", staff.id)
        .equals("auth.user.role", "personnel")
        .missing("auth.user.password")
        .missing("auth.user.remember_token");

    Ok(())
}

#[laravel::test]
async fn invalid_login_credentials_stay_guest(app: Application) -> laravel::Result<()> {
    let member = create!(User::factory() {
        password: "password",
    })
    .await?;

    app.post("/login")
        .form([("email", member.email.as_str()), ("password", "wrong-password")])
        .await
        .assert_guest()
        .assert_invalid(&["email"]);

    Ok(())
}

#[laravel::test]
async fn guests_are_redirected_to_login_from_protected_dashboards(app: Application) {
    app.get("/dashboard").await.assert_redirect_to("/login");
    app.get("/personnel/dashboard").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn members_are_forbidden_from_personnel_routes(app: Application) -> laravel::Result<()> {
    let member = User::factory().create().await?;

    app.get("/personnel/dashboard")
        .acting_as(&member)
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn personnel_visiting_member_dashboard_are_redirected_to_personnel_dashboard(
    app: Application,
) -> laravel::Result<()> {
    let staff = User::factory().personnel().create().await?;

    app.get("/dashboard")
        .acting_as(&staff)
        .await
        .assert_redirect_to("/personnel/dashboard");

    Ok(())
}

#[laravel::test]
async fn authenticated_users_can_log_out(app: Application) -> laravel::Result<()> {
    let member = User::factory().create().await?;

    app.post("/logout")
        .acting_as(&member)
        .await
        .assert_redirect_to("/login")
        .assert_guest();

    Ok(())
}
