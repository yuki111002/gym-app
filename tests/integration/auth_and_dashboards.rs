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

#[tokio::test]
async fn proxied_https_login_persists_database_session_and_redirects_over_https() -> laravel::Result<()> {
    let app = app::testing::configure()
        .with_envs([
            ("APP_URL", "https://gymbro-ph.vercel.app"),
            ("SESSION_DRIVER", "database"),
        ])
        .create();

    app.scope(|| async {
        let member = create!(User::factory() {
            password: "password",
        })
        .await?;

        let proxy_ip = [10, 0, 0, 1];
        let client_ip = "203.0.113.10";
        let cookie_name = app.config().session.cookie.clone();

        let login_page = app
            .get("http://gymbro-ph.vercel.app/login")
            .with_ip(proxy_ip)
            .header("host", "gymbro-ph.vercel.app")
            .header("x-forwarded-proto", "https")
            .header("x-forwarded-host", "gymbro-ph.vercel.app")
            .header("x-forwarded-for", client_ip)
            .await;

        login_page.assert_ok();
        let inertia_version = login_page.assert_inertia().page().version.clone();
        let guest_session_id = login_page
            .cookie(&cookie_name)
            .expect("GET /login should issue a session cookie");

        let login_response = app
            .post("http://gymbro-ph.vercel.app/login")
            .with_ip(proxy_ip)
            .with_cookies_from(&login_page)
            .header("host", "gymbro-ph.vercel.app")
            .header("x-forwarded-proto", "https")
            .header("x-forwarded-host", "gymbro-ph.vercel.app")
            .header("x-forwarded-for", client_ip)
            .header("x-inertia", "true")
            .header("referer", "https://gymbro-ph.vercel.app/login")
            .json(serde_json::json!({
                "email": member.email,
                "password": "password",
                "remember": "true",
            }))
            .header("accept", "text/html, application/xhtml+xml")
            .await;

        login_response.assert_found();
        assert_eq!(
            login_response.header("location"),
            Some("https://gymbro-ph.vercel.app/dashboard"),
            "proxied HTTPS login must redirect to https://, not http://"
        );

        let raw_session_cookie = login_response
            .headers()
            .get_all("set-cookie")
            .iter()
            .filter_map(|value| value.to_str().ok())
            .find(|cookie| cookie.starts_with(&format!("{cookie_name}=")))
            .expect("POST /login must emit a Set-Cookie header for the session");
        assert!(
            raw_session_cookie.contains("Secure"),
            "session cookie should carry Secure attribute: {raw_session_cookie}"
        );
        assert!(
            raw_session_cookie.contains("HttpOnly"),
            "session cookie should carry HttpOnly attribute: {raw_session_cookie}"
        );
        assert!(
            raw_session_cookie.contains("SameSite=Lax"),
            "session cookie should carry SameSite=Lax attribute: {raw_session_cookie}"
        );

        let auth_session_id = login_response
            .cookie(&cookie_name)
            .expect("POST /login should return a decrypted session ID");
        assert_ne!(
            auth_session_id, guest_session_id,
            "POST /login must regenerate the session ID"
        );

        let old_session_exists = laravel::db::table("sessions")
            .filter(laravel::db::col("id").eq(guest_session_id.as_str()))
            .exists()
            .await?;
        assert!(!old_session_exists, "old guest session row should be destroyed");

        let persisted_user_id: Option<i64> = laravel::db::table("sessions")
            .select(["user_id"])
            .filter(laravel::db::col("id").eq(auth_session_id.as_str()))
            .into_query()
            .scalar()
            .await?;
        assert_eq!(
            persisted_user_id,
            Some(i64::try_from(member.id).expect("user id fits i64")),
            "regenerated session row must persist authenticated user_id in sessions table"
        );

        let persisted_ip: Option<String> = laravel::db::table("sessions")
            .select(["ip_address"])
            .filter(laravel::db::col("id").eq(auth_session_id.as_str()))
            .into_query()
            .scalar()
            .await?;
        assert_eq!(
            persisted_ip.as_deref(),
            Some(client_ip),
            "trusted proxy should record client IP from X-Forwarded-For"
        );

        app.get("http://gymbro-ph.vercel.app/dashboard")
            .with_ip(proxy_ip)
            .with_cookies_from(&login_response)
            .header("host", "gymbro-ph.vercel.app")
            .header("x-forwarded-proto", "https")
            .header("x-forwarded-host", "gymbro-ph.vercel.app")
            .header("x-forwarded-for", client_ip)
            .header("x-inertia", "true")
            .header("x-inertia-version", &inertia_version)
            .await
            .assert_ok()
            .assert_inertia()
            .component("Dashboard/Member")
            .equals("auth.user.id", member.id)
            .equals("auth.user.role", "member");

        // Verify failed login without Referer redirects back over https:// and surfaces validation errors.
        let guest_login_page = app
            .get("http://gymbro-ph.vercel.app/login")
            .with_ip(proxy_ip)
            .header("host", "gymbro-ph.vercel.app")
            .header("x-forwarded-proto", "https")
            .header("x-forwarded-host", "gymbro-ph.vercel.app")
            .header("x-forwarded-for", client_ip)
            .await;

        let invalid_response = app
            .post("http://gymbro-ph.vercel.app/login")
            .with_ip(proxy_ip)
            .with_cookies_from(&guest_login_page)
            .header("host", "gymbro-ph.vercel.app")
            .header("x-forwarded-proto", "https")
            .header("x-forwarded-host", "gymbro-ph.vercel.app")
            .header("x-forwarded-for", client_ip)
            .header("x-inertia", "true")
            .json(serde_json::json!({
                "email": member.email,
                "password": "wrong-password",
            }))
            .header("accept", "text/html, application/xhtml+xml")
            .await;

        invalid_response.assert_found().assert_guest();
        assert_eq!(
            invalid_response.header("location"),
            Some("https://gymbro-ph.vercel.app/login"),
            "failed login redirect must stay on https://"
        );

        app.get("http://gymbro-ph.vercel.app/login")
            .with_ip(proxy_ip)
            .with_cookies_from(&invalid_response)
            .header("host", "gymbro-ph.vercel.app")
            .header("x-forwarded-proto", "https")
            .header("x-forwarded-host", "gymbro-ph.vercel.app")
            .header("x-forwarded-for", client_ip)
            .header("x-inertia", "true")
            .header("x-inertia-version", &inertia_version)
            .await
            .assert_ok()
            .assert_inertia()
            .component("Auth/Login")
            .equals("errors.email", "These credentials do not match our records.");

        Ok(())
    })
    .await
}
