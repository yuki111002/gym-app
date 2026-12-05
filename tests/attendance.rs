use app::models::{AttendanceLog, ServicePackage, Subscription, User};
use laravel::model::create;
use laravel::prelude::Dates;
use laravel::testing::prelude::*;

async fn fetch_todays_qr_token(app: &Application, staff: &User) -> String {
    let mut captured = String::new();
    app.get("/personnel/attendance")
        .acting_as(staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Personnel/Attendance")
        .satisfies("qr_token", |token: String| {
            captured = token;
            !captured.is_empty()
        });

    captured
}

#[laravel::test]
async fn active_member_scanning_valid_token_records_valid_attendance_log(app: Application) -> laravel::Result<()> {
    let staff = User::factory().personnel().create().await?;
    let member = User::factory().create().await?;
    let package = create!(ServicePackage {
        name: "Monthly Gym Membership",
        package_type: "membership",
        duration_days: 30,
        price_cents: 4900,
        is_active: true,
    })
    .await?;

    let now = laravel::now();
    create!(Subscription {
        user_id: member.id,
        service_package_id: package.id,
        status: "active",
        starts_at: now.minus(2.days()).timestamp(),
        ends_at: now.plus(28.days()).timestamp(),
    })
    .await?;

    let token = fetch_todays_qr_token(&app, &staff).await;

    let response = app
        .post("/attendance/check-in")
        .acting_as(&member)
        .form([("token", token.as_str())])
        .await;

    response.assert_redirect_to("/attendance/scan");

    let log = AttendanceLog::first_where(AttendanceLog::user_id.eq(member.id))
        .await?
        .expect("attendance log should be recorded");
    assert_eq!(log.status, "valid");

    app.get("/attendance/scan")
        .acting_as(&member)
        .with_cookies_from(&response)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Attendance/Scan")
        .has_count("logs", 1)
        .equals("logs.0.status", "valid")
        .flash("check_in_status", "valid");

    Ok(())
}

#[laravel::test]
async fn expired_and_unsubscribed_members_scanning_valid_token_record_denied_expired(
    app: Application,
) -> laravel::Result<()> {
    let staff = User::factory().personnel().create().await?;
    let unsubscribed = User::factory().create().await?;
    let expired_member = User::factory().create().await?;
    let package = create!(ServicePackage {
        name: "Monthly Gym Membership",
        package_type: "membership",
        duration_days: 30,
        price_cents: 4900,
        is_active: true,
    })
    .await?;

    let now = laravel::now();
    create!(Subscription {
        user_id: expired_member.id,
        service_package_id: package.id,
        status: "active",
        starts_at: now.minus(31.days()).timestamp(),
        ends_at: now.minus(1.day()).timestamp(),
    })
    .await?;

    let token = fetch_todays_qr_token(&app, &staff).await;

    let unsub_response = app
        .post("/attendance/check-in")
        .acting_as(&unsubscribed)
        .form([("token", token.as_str())])
        .await;
    unsub_response.assert_redirect_to("/attendance/scan");

    let unsub_log = AttendanceLog::first_where(AttendanceLog::user_id.eq(unsubscribed.id))
        .await?
        .expect("unsubscribed member denial should be logged");
    assert_eq!(unsub_log.status, "denied_expired");

    app.get("/attendance/scan")
        .acting_as(&unsubscribed)
        .with_cookies_from(&unsub_response)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Attendance/Scan")
        .flash("check_in_status", "denied_expired");

    app.post("/attendance/check-in")
        .acting_as(&expired_member)
        .form([("token", token.as_str())])
        .await
        .assert_redirect_to("/attendance/scan");

    let expired_log = AttendanceLog::first_where(AttendanceLog::user_id.eq(expired_member.id))
        .await?
        .expect("expired member denial should be logged");
    assert_eq!(expired_log.status, "denied_expired");

    Ok(())
}

#[laravel::test]
async fn invalid_or_previous_day_token_is_rejected_without_logging(app: Application) -> laravel::Result<()> {
    app.freeze_second();
    let staff = User::factory().personnel().create().await?;
    let member = User::factory().create().await?;
    let package = create!(ServicePackage {
        name: "Monthly Gym Membership",
        package_type: "membership",
        duration_days: 30,
        price_cents: 4900,
        is_active: true,
    })
    .await?;

    let now = laravel::now();
    create!(Subscription {
        user_id: member.id,
        service_package_id: package.id,
        status: "active",
        starts_at: now.timestamp(),
        ends_at: now.plus(30.days()).timestamp(),
    })
    .await?;

    let yesterdays_token = fetch_todays_qr_token(&app, &staff).await;

    app.travel(1.day());

    app.post("/attendance/check-in")
        .acting_as(&member)
        .form([("token", yesterdays_token.as_str())])
        .await
        .assert_invalid(&["token"]);

    app.post("/attendance/check-in")
        .acting_as(&member)
        .form([("token", "GYM-INVALID-TOKEN")])
        .await
        .assert_invalid(&["token"]);

    let logged = AttendanceLog::query()
        .filter(AttendanceLog::user_id.eq(member.id))
        .count()
        .await?;
    assert_eq!(logged, 0, "invalid tokens must not create attendance logs");

    Ok(())
}

#[laravel::test]
async fn personnel_can_view_daily_qr_and_filter_attendance_logs(app: Application) -> laravel::Result<()> {
    app.freeze_second();
    let staff = User::factory().personnel().create().await?;
    let member_a = create!(User::factory() { name: "Alex Valid" }).await?;
    let member_b = create!(User::factory() { name: "Jordan Expired" }).await?;

    let now = laravel::now();
    let today_date = now.format("%Y-%m-%d");

    create!(AttendanceLog {
        user_id: member_a.id,
        status: "valid",
        checked_in_at: now.timestamp(),
    })
    .await?;

    create!(AttendanceLog {
        user_id: member_b.id,
        status: "denied_expired",
        checked_in_at: now.minus(1.day()).timestamp(),
    })
    .await?;

    app.get("/personnel/attendance")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Personnel/Attendance")
        .equals("qr_date", today_date.as_str())
        .has("qr_token")
        .has_count("logs", 2);

    app.get("/personnel/attendance?status=valid")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Personnel/Attendance")
        .has_count("logs", 1)
        .equals("logs.0.member_name", "Alex Valid")
        .equals("logs.0.status", "valid");

    app.get(format!("/personnel/attendance?date={today_date}"))
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Personnel/Attendance")
        .has_count("logs", 1)
        .equals("logs.0.status", "valid");

    Ok(())
}

#[laravel::test]
async fn members_are_forbidden_from_personnel_attendance_route(app: Application) -> laravel::Result<()> {
    let member = User::factory().create().await?;

    app.get("/personnel/attendance")
        .acting_as(&member)
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn guests_are_redirected_from_attendance_routes(app: Application) {
    app.get("/attendance/scan").await.assert_redirect_to("/login");
    app.post("/attendance/check-in").await.assert_redirect_to("/login");
    app.get("/personnel/attendance").await.assert_redirect_to("/login");
}
