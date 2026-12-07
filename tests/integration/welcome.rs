use app::models::{Product, ServicePackage, User};
use laravel::model::create;
use laravel::testing::prelude::*;
use serde_json::Value;

#[laravel::test]
async fn the_welcome_page_renders_active_featured_products_and_packages_for_guests(
    app: Application,
) -> laravel::Result<()> {
    create!(Product {
        name: "Gym Bro Oversized Pump Tee",
        category: "merch",
        description: "Heavyweight cotton tee",
        price_cents: 3200,
        stock: 20,
        variant: "Black / L",
        is_active: true,
    })
    .await?;

    create!(Product {
        name: "Creatine Monohydrate 300g",
        category: "supplement",
        description: "Pure micronized creatine",
        price_cents: 2900,
        stock: 15,
        variant: "Unflavored",
        is_active: true,
    })
    .await?;

    create!(Product {
        name: "Archived Singlet",
        category: "merch",
        price_cents: 1900,
        stock: 5,
        is_active: false,
    })
    .await?;

    create!(ServicePackage {
        name: "Monthly Gym Membership",
        package_type: "membership",
        description: "30 days full floor access",
        duration_days: 30,
        price_cents: 4900,
        is_active: true,
    })
    .await?;

    create!(ServicePackage {
        name: "1-on-1 Coaching Package",
        package_type: "coaching",
        description: "Weekly personal training",
        duration_days: 30,
        price_cents: 14900,
        is_active: true,
    })
    .await?;

    create!(ServicePackage {
        name: "Discontinued Promo Plan",
        package_type: "membership",
        description: "Inactive package",
        duration_days: 14,
        price_cents: 1500,
        is_active: false,
    })
    .await?;

    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Welcome")
        .equals("auth.user", Value::Null)
        .has_count("products", 2)
        .equals("products.0.name", "Gym Bro Oversized Pump Tee")
        .equals("products.1.name", "Creatine Monohydrate 300g")
        .has_count("packages", 2)
        .equals("packages.0.name", "1-on-1 Coaching Package")
        .equals("packages.1.name", "Monthly Gym Membership");

    Ok(())
}

#[laravel::test]
async fn the_welcome_page_caps_featured_products_and_shares_authenticated_user(
    app: Application,
) -> laravel::Result<()> {
    let member = User::factory().create().await?;

    for idx in 1..=8 {
        create!(Product {
            name: format!("Featured Product {idx:02}"),
            category: "merch",
            price_cents: 2000 + idx * 100,
            stock: 10,
            is_active: true,
        })
        .await?;
    }

    app.get("/")
        .acting_as(&member)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Welcome")
        .equals("auth.user.id", member.id)
        .equals("auth.user.role", "member")
        .has_count("products", 6);

    let personnel = User::factory().personnel().create().await?;

    app.get("/")
        .acting_as(&personnel)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Welcome")
        .equals("auth.user.id", personnel.id)
        .equals("auth.user.role", "personnel");

    Ok(())
}
