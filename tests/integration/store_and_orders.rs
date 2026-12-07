use app::models::{Order, OrderItem, Product, User};
use laravel::model::create;
use laravel::testing::prelude::*;
use serde_json::Value;

#[laravel::test]
async fn database_seeder_populates_merch_and_supplement_products_idempotently(app: Application) -> laravel::Result<()> {
    app.seed(app::seeders::database).await;
    let first_count = Product::query().count().await?;

    app.seed(app::seeders::database).await;
    let second_count = Product::query().count().await?;

    assert_eq!(first_count, second_count);

    let merch_count = Product::query().filter(Product::category.eq("merch")).count().await?;
    let supp_count = Product::query()
        .filter(Product::category.eq("supplement"))
        .count()
        .await?;
    assert!(merch_count >= 3, "expected at least 3 seeded merch items");
    assert!(supp_count >= 3, "expected at least 3 seeded supplement items");

    Ok(())
}

#[laravel::test]
async fn public_visitors_can_browse_active_products_and_filter_by_category(app: Application) -> laravel::Result<()> {
    create!(Product {
        name: "Oversized Pump Tee",
        category: "merch",
        description: "Heavyweight cotton",
        price_cents: 3200,
        stock: 20,
        variant: "Black / L",
        is_active: true,
    })
    .await?;

    create!(Product {
        name: "Creatine Monohydrate",
        category: "supplement",
        description: "300g micronized",
        price_cents: 2900,
        stock: 15,
        variant: "Unflavored",
        is_active: true,
    })
    .await?;

    create!(Product {
        name: "Discontinued Tank",
        category: "merch",
        price_cents: 1500,
        stock: 5,
        is_active: false,
    })
    .await?;

    app.get("/store")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Index")
        .equals("auth.user", Value::Null)
        .has_count("products", 2);

    app.get("/store?category=merch")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Index")
        .has_count("products", 1)
        .equals("products.0.name", "Oversized Pump Tee")
        .equals("products.0.category", "merch");

    app.get("/store?category=supplement")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Index")
        .has_count("products", 1)
        .equals("products.0.name", "Creatine Monohydrate")
        .equals("products.0.category", "supplement");

    Ok(())
}

#[laravel::test]
async fn member_can_add_to_cart_and_checkout_decrementing_stock(app: Application) -> laravel::Result<()> {
    let member = create!(User::factory() {
        password: "password",
    })
    .await?;

    let tee = create!(Product {
        name: "Oversized Pump Tee",
        category: "merch",
        price_cents: 3200,
        stock: 5,
        variant: "Black / L",
        is_active: true,
    })
    .await?;

    let creatine = create!(Product {
        name: "Creatine 300g",
        category: "supplement",
        price_cents: 2900,
        stock: 10,
        variant: "Unflavored",
        is_active: true,
    })
    .await?;

    let login = app
        .post("/login")
        .form([("email", member.email.as_str()), ("password", "password")])
        .await;
    login.assert_redirect_to("/dashboard");

    let tee_id = tee.id.to_string();
    let add_one = app
        .post("/cart/items")
        .with_cookies_from(&login)
        .form([("product_id", tee_id.as_str()), ("quantity", "2")])
        .await;
    add_one.assert_redirect();

    let creatine_id = creatine.id.to_string();
    let add_two = app
        .post("/cart/items")
        .with_cookies_from(&add_one)
        .form([("product_id", creatine_id.as_str()), ("quantity", "1")])
        .await;
    add_two.assert_redirect();

    app.get("/cart")
        .with_cookies_from(&add_two)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Cart")
        .has_count("items", 2)
        .equals("total_cents", 9300);

    let checkout = app.post("/orders").with_cookies_from(&add_two).await;
    checkout.assert_redirect_to("/orders");

    let order = Order::first_where(Order::user_id.eq(member.id))
        .await?
        .expect("order should be created");
    assert_eq!(order.total_cents, 9300);
    assert_eq!(order.status, "pending");

    let items = OrderItem::query()
        .filter(OrderItem::order_id.eq(order.id))
        .get()
        .await?;
    assert_eq!(items.len(), 2);

    let updated_tee = Product::find_or_fail(tee.id).await?;
    let updated_creatine = Product::find_or_fail(creatine.id).await?;
    assert_eq!(updated_tee.stock, 3);
    assert_eq!(updated_creatine.stock, 9);

    app.get("/cart")
        .with_cookies_from(&checkout)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Store/Cart")
        .has_count("items", 0);

    app.get("/orders")
        .with_cookies_from(&checkout)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Orders/Index")
        .has_count("orders", 1)
        .equals("orders.0.total_cents", 9300)
        .equals("orders.0.status", "pending");

    Ok(())
}

#[laravel::test]
async fn checkout_rejects_out_of_stock_quantities_and_rolls_back_atomically(app: Application) -> laravel::Result<()> {
    let member = User::factory().create().await?;
    let p1 = create!(Product {
        name: "Lifting Straps",
        category: "merch",
        price_cents: 1800,
        stock: 5,
        is_active: true,
    })
    .await?;
    let p2 = create!(Product {
        name: "Whey Isolate",
        category: "supplement",
        price_cents: 5900,
        stock: 1,
        is_active: true,
    })
    .await?;

    app.post("/orders")
        .acting_as(&member)
        .json(json!({
            "items": [
                { "product_id": p1.id, "quantity": 2 },
                { "product_id": p2.id, "quantity": 3 }
            ]
        }))
        .await
        .assert_invalid(&["cart"]);

    let orders_count = Order::query().filter(Order::user_id.eq(member.id)).count().await?;
    assert_eq!(orders_count, 0);

    let p1_after = Product::find_or_fail(p1.id).await?;
    let p2_after = Product::find_or_fail(p2.id).await?;
    assert_eq!(p1_after.stock, 5, "stock must roll back when another line fails");
    assert_eq!(p2_after.stock, 1);

    Ok(())
}

#[laravel::test]
async fn personnel_can_update_order_status_and_manage_inventory(app: Application) -> laravel::Result<()> {
    let staff = User::factory().personnel().create().await?;
    let member = User::factory().create().await?;
    let product = create!(Product {
        name: "Pre-Workout",
        category: "supplement",
        price_cents: 4200,
        stock: 10,
        variant: "Blood Orange",
        is_active: true,
    })
    .await?;

    let order = create!(Order {
        user_id: member.id,
        total_cents: 4200,
        status: "pending",
    })
    .await?;

    create!(OrderItem {
        order_id: order.id,
        product_id: product.id,
        quantity: 1,
        unit_price_cents: 4200,
    })
    .await?;

    app.get("/personnel/orders")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Personnel/Orders")
        .has_count("orders", 1)
        .equals("orders.0.status", "pending");

    let order_path = format!("/personnel/orders/{}", order.id);
    app.patch(&order_path)
        .acting_as(&staff)
        .form([("status", "paid")])
        .await
        .assert_redirect();
    assert_eq!(Order::find_or_fail(order.id).await?.status, "paid");

    app.patch(&order_path)
        .acting_as(&staff)
        .form([("status", "picked_up")])
        .await
        .assert_redirect();
    assert_eq!(Order::find_or_fail(order.id).await?.status, "picked_up");

    app.get("/personnel/inventory")
        .acting_as(&staff)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Personnel/Inventory")
        .has_count("products", 1);

    app.patch(format!("/personnel/inventory/{}", product.id))
        .acting_as(&staff)
        .form([("stock", "42"), ("is_active", "false")])
        .await
        .assert_redirect();

    let updated = Product::find_or_fail(product.id).await?;
    assert_eq!(updated.stock, 42);
    assert!(!updated.is_active);

    Ok(())
}

#[laravel::test]
async fn members_are_forbidden_from_personnel_order_and_inventory_endpoints(app: Application) -> laravel::Result<()> {
    let member = User::factory().create().await?;
    let product = create!(Product {
        name: "Lifting Straps",
        category: "merch",
        price_cents: 1800,
        stock: 8,
        is_active: true,
    })
    .await?;
    let order = create!(Order {
        user_id: member.id,
        total_cents: 1800,
        status: "pending",
    })
    .await?;

    app.get("/personnel/orders").acting_as(&member).await.assert_forbidden();
    app.patch(format!("/personnel/orders/{}", order.id))
        .acting_as(&member)
        .form([("status", "paid")])
        .await
        .assert_forbidden();

    app.get("/personnel/inventory")
        .acting_as(&member)
        .await
        .assert_forbidden();
    app.patch(format!("/personnel/inventory/{}", product.id))
        .acting_as(&member)
        .form([("stock", "99"), ("is_active", "true")])
        .await
        .assert_forbidden();

    assert_eq!(Order::find_or_fail(order.id).await?.status, "pending");
    assert_eq!(Product::find_or_fail(product.id).await?.stock, 8);

    Ok(())
}

#[laravel::test]
async fn guests_are_redirected_from_member_and_personnel_store_routes(app: Application) {
    app.get("/cart").await.assert_redirect_to("/login");
    app.post("/cart/items").await.assert_redirect_to("/login");
    app.get("/orders").await.assert_redirect_to("/login");
    app.post("/orders").await.assert_redirect_to("/login");
    app.get("/personnel/orders").await.assert_redirect_to("/login");
    app.get("/personnel/inventory").await.assert_redirect_to("/login");
}
