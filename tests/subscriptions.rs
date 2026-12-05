use app::models::{ServicePackage, Subscription, User};
use laravel::model::create;
use laravel::prelude::Dates;
use laravel::testing::prelude::*;

#[laravel::test]
async fn database_seeder_populates_packages_personnel_and_members_idempotently(
    app: Application,
) -> laravel::Result<()> {
    app.seed(app::seeders::database).await;
    let packages_after_first = ServicePackage::query().count().await?;
    let users_after_first = User::query().count().await?;

    app.seed(app::seeders::database).await;
    let packages_after_second = ServicePackage::query().count().await?;
    let users_after_second = User::query().count().await?;

    assert!(packages_after_first >= 3, "expected at least 3 seeded service packages");
    assert_eq!(packages_after_first, packages_after_second);
    assert_eq!(users_after_first, users_after_second);

    let personnel_count = User::query().filter(User::role.eq("personnel")).count().await?;
    let member_count = User::query().filter(User::role.eq("member")).count().await?;
    assert!(personnel_count >= 1, "expected at least one seeded personnel user");
    assert!(member_count >= 2, "expected sample seeded member users");

    Ok(())
}

#[laravel::test]
async fn member_can_view_only_active_service_packages(app: Application) -> laravel::Result<()> {
    let member = User::factory().create().await?;

    create!(ServicePackage {
        name: "Monthly Gym Membership",
        package_type: "membership",
        description: "30-day floor access",
        duration_days: 30,
        price_cents: 4900,
        is_active: true,
    })
    .await?;

    create!(ServicePackage {
        name: "1-on-1 Coaching",
        package_type: "coaching",
        description: "Personal trainer sessions",
        duration_days: 30,
        price_cents: 14900,
        is_active: true,
    })
    .await?;

    create!(ServicePackage {
        name: "Archived Promo",
        package_type: "membership",
        description: "No longer offered",
        duration_days: 14,
        price_cents: 1900,
        is_active: false,
    })
    .await?;

    app.get("/packages")
        .acting_as(&member)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Packages/Index")
        .has_count("packages", 2);

    Ok(())
}

#[laravel::test]
async fn member_can_avail_a_package_and_see_pending_status_on_dashboard(app: Application) -> laravel::Result<()> {
    let member = User::factory().create().await?;
    let package = create!(ServicePackage {
        name: "3-Month Membership",
        package_type: "membership",
        description: "90 days unlimited access",
        duration_days: 90,
        price_cents: 12900,
        is_active: true,
    })
    .await?;

    let package_id = package.id.to_string();
    app.post("/subscriptions")
        .acting_as(&member)
        .form([("service_package_id", package_id.as_str())])
        .await
        .assert_redirect_to("/dashboard");

    let subscription = Subscription::first_where(Subscription::user_id.eq(member.id))
        .await?
        .expect("subscription should be created");
    assert_eq!(subscription.service_package_id, package.id);
    assert_eq!(subscription.status, "pending");
    assert_eq!(subscription.starts_at, None);
    assert_eq!(subscription.ends_at, None);

    app.get("/dashboard")
        .acting_as(&member)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard/Member")
        .equals("subscription.status", "pending")
        .equals("subscription.package_name", "3-Month Membership");

    Ok(())
}

#[laravel::test]
async fn member_cannot_avail_an_inactive_package(app: Application) -> laravel::Result<()> {
    let member = User::factory().create().await?;
    let inactive = create!(ServicePackage {
        name: "Discontinued Pass",
        package_type: "membership",
        duration_days: 30,
        price_cents: 3000,
        is_active: false,
    })
    .await?;

    let package_id = inactive.id.to_string();
    app.post("/subscriptions")
        .acting_as(&member)
        .form([("service_package_id", package_id.as_str())])
        .await
        .assert_invalid(&["service_package_id"]);

    let count = Subscription::query()
        .filter(Subscription::user_id.eq(member.id))
        .count()
        .await?;
    assert_eq!(count, 0);

    Ok(())
}

#[laravel::test]
async fn personnel_can_view_search_and_filter_client_monitor(app: Application) -> laravel::Result<()> {
    let staff = User::factory().personnel().create().await?;
    let alice = create!(User::factory() {
        name: "Alice Active",
        email: "alice@gymbro.test",
    })
    .await?;
    let bob = create!(User::factory() {
        name: "Bob Pending",
        email: "bob@gymbro.test",
    })
    .await?;
    let _cara = create!(User::factory() {
        name: "Cara None",
        email: "cara@gymbro.test",
    })
    .await?;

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
        user_id: alice.id,
        service_package_id: package.id,
        status: "active",
        starts_at: now.timestamp(),
        ends_at: now.plus(30.days()).timestamp(),
    })
    .await?;

    create!(Subscription {
        user_id: bob.id,
        service_package_id: package.id,
        status: "pending",
    })
    .await?;

    app.get("/personnel/clients")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard/Personnel")
        .has_count("clients", 3);

    app.get("/personnel/clients?status=pending")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard/Personnel")
        .has_count("clients", 1)
        .equals("clients.0.email", "bob@gymbro.test")
        .equals("clients.0.status", "pending");

    app.get("/personnel/clients?search=alice")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard/Personnel")
        .has_count("clients", 1)
        .equals("clients.0.name", "Alice Active")
        .equals("clients.0.status", "active");

    app.get("/personnel/dashboard")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Dashboard/Personnel")
        .has_count("clients", 3);

    Ok(())
}

#[laravel::test]
async fn personnel_can_activate_pending_subscription_and_mark_expired(app: Application) -> laravel::Result<()> {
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

    let subscription = create!(Subscription {
        user_id: member.id,
        service_package_id: package.id,
        status: "pending",
    })
    .await?;

    let path = format!("/personnel/subscriptions/{}", subscription.id);
    app.patch(&path)
        .acting_as(&staff)
        .form([("status", "active")])
        .await
        .assert_redirect();

    let activated = Subscription::find_or_fail(subscription.id).await?;
    assert_eq!(activated.status, "active");
    let starts_at = activated.starts_at.expect("starts_at should be populated");
    let ends_at = activated.ends_at.expect("ends_at should be populated");
    assert_eq!(starts_at.diff_in_days(&ends_at), 30);

    app.patch(&path)
        .acting_as(&staff)
        .form([("status", "expired")])
        .await
        .assert_redirect();

    let expired = Subscription::find_or_fail(subscription.id).await?;
    assert_eq!(expired.status, "expired");

    Ok(())
}

#[laravel::test]
async fn members_are_forbidden_from_personnel_client_monitor_and_subscription_updates(
    app: Application,
) -> laravel::Result<()> {
    let member = User::factory().create().await?;
    let package = create!(ServicePackage {
        name: "Monthly Gym Membership",
        package_type: "membership",
        duration_days: 30,
        price_cents: 4900,
        is_active: true,
    })
    .await?;
    let subscription = create!(Subscription {
        user_id: member.id,
        service_package_id: package.id,
        status: "pending",
    })
    .await?;

    app.get("/personnel/clients")
        .acting_as(&member)
        .await
        .assert_forbidden();

    app.patch(format!("/personnel/subscriptions/{}", subscription.id))
        .acting_as(&member)
        .form([("status", "active")])
        .await
        .assert_forbidden();

    let unchanged = Subscription::find_or_fail(subscription.id).await?;
    assert_eq!(unchanged.status, "pending");

    Ok(())
}

#[laravel::test]
async fn guests_are_redirected_from_subscription_and_personnel_routes(app: Application) {
    app.get("/packages").await.assert_redirect_to("/login");
    app.post("/subscriptions").await.assert_redirect_to("/login");
    app.get("/personnel/clients").await.assert_redirect_to("/login");
    app.patch("/personnel/subscriptions/1")
        .await
        .assert_redirect_to("/login");
}
