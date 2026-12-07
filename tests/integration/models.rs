use app::models::{AttendanceLog, Order, OrderItem, Product, ServicePackage, Subscription, User, UserFactory};
use laravel::db::{self, values};
use laravel::model::{Column, Model, create};
use laravel::testing::prelude::*;
use laravel::time::Timestamp;

fn assert_column<M: Model, T>(col: Column<M, T>, expected: &str) {
    assert_eq!(col.name(), expected);
}

async fn insert_user(email: &str) -> laravel::Result<u64> {
    let id = db::table("users")
        .insert_get_id(
            values! {
                name: "Test Member",
                email: email,
                password: "hashed-password",
            },
            "id",
        )
        .await?;

    Ok(u64::try_from(id).expect("generated user id should be non-negative"))
}

#[test]
fn product_model_defines_expected_table_and_columns() {
    assert_eq!(Product::META.table, "products");
    assert_column::<Product, u64>(Product::id, "id");
    assert_column::<Product, String>(Product::name, "name");
    assert_column::<Product, String>(Product::category, "category");
    assert_column::<Product, Option<String>>(Product::description, "description");
    assert_column::<Product, i32>(Product::price_cents, "price_cents");
    assert_column::<Product, i32>(Product::stock, "stock");
    assert_column::<Product, Option<String>>(Product::variant, "variant");
    assert_column::<Product, Option<String>>(Product::image_url, "image_url");
    assert_column::<Product, bool>(Product::is_active, "is_active");
    assert_column::<Product, Timestamp>(Product::created_at, "created_at");
    assert_column::<Product, Timestamp>(Product::updated_at, "updated_at");
}

#[test]
fn service_package_model_defines_expected_table_and_columns() {
    assert_eq!(ServicePackage::META.table, "service_packages");
    assert_column::<ServicePackage, u64>(ServicePackage::id, "id");
    assert_column::<ServicePackage, String>(ServicePackage::name, "name");
    assert_column::<ServicePackage, String>(ServicePackage::package_type, "package_type");
    assert_column::<ServicePackage, Option<String>>(ServicePackage::description, "description");
    assert_column::<ServicePackage, i32>(ServicePackage::duration_days, "duration_days");
    assert_column::<ServicePackage, i32>(ServicePackage::price_cents, "price_cents");
    assert_column::<ServicePackage, bool>(ServicePackage::is_active, "is_active");
    assert_column::<ServicePackage, Timestamp>(ServicePackage::created_at, "created_at");
    assert_column::<ServicePackage, Timestamp>(ServicePackage::updated_at, "updated_at");
}

#[test]
fn subscription_model_defines_expected_table_and_columns() {
    assert_eq!(Subscription::META.table, "subscriptions");
    assert_column::<Subscription, u64>(Subscription::id, "id");
    assert_column::<Subscription, u64>(Subscription::user_id, "user_id");
    assert_column::<Subscription, u64>(Subscription::service_package_id, "service_package_id");
    assert_column::<Subscription, String>(Subscription::status, "status");
    assert_column::<Subscription, Option<Timestamp>>(Subscription::starts_at, "starts_at");
    assert_column::<Subscription, Option<Timestamp>>(Subscription::ends_at, "ends_at");
    assert_column::<Subscription, Timestamp>(Subscription::created_at, "created_at");
    assert_column::<Subscription, Timestamp>(Subscription::updated_at, "updated_at");
}

#[test]
fn order_and_order_item_models_define_expected_tables_and_columns() {
    assert_eq!(Order::META.table, "orders");
    assert_column::<Order, u64>(Order::id, "id");
    assert_column::<Order, u64>(Order::user_id, "user_id");
    assert_column::<Order, i32>(Order::total_cents, "total_cents");
    assert_column::<Order, String>(Order::status, "status");
    assert_column::<Order, Timestamp>(Order::created_at, "created_at");
    assert_column::<Order, Timestamp>(Order::updated_at, "updated_at");

    assert_eq!(OrderItem::META.table, "order_items");
    assert_column::<OrderItem, u64>(OrderItem::id, "id");
    assert_column::<OrderItem, u64>(OrderItem::order_id, "order_id");
    assert_column::<OrderItem, u64>(OrderItem::product_id, "product_id");
    assert_column::<OrderItem, i32>(OrderItem::quantity, "quantity");
    assert_column::<OrderItem, i32>(OrderItem::unit_price_cents, "unit_price_cents");
    assert_column::<OrderItem, Timestamp>(OrderItem::created_at, "created_at");
    assert_column::<OrderItem, Timestamp>(OrderItem::updated_at, "updated_at");
}

#[test]
fn attendance_log_model_defines_expected_table_and_columns() {
    assert_eq!(AttendanceLog::META.table, "attendance_logs");
    assert_column::<AttendanceLog, u64>(AttendanceLog::id, "id");
    assert_column::<AttendanceLog, u64>(AttendanceLog::user_id, "user_id");
    assert_column::<AttendanceLog, String>(AttendanceLog::status, "status");
    assert_column::<AttendanceLog, Timestamp>(AttendanceLog::checked_in_at, "checked_in_at");
    assert_column::<AttendanceLog, Timestamp>(AttendanceLog::created_at, "created_at");
    assert_column::<AttendanceLog, Timestamp>(AttendanceLog::updated_at, "updated_at");
}

#[test]
fn user_and_user_factory_remain_exported() {
    let _type_check: fn() -> UserFactory = User::factory;
}

#[laravel::test]
async fn migrated_tables_persist_and_hydrate_all_domain_models(_app: Application) -> laravel::Result<()> {
    let user_id = insert_user("member@gymbro.test").await?;

    let product = create!(Product {
        name: "Whey Protein",
        category: "supplement",
        description: "2lb vanilla tub",
        price_cents: 4500,
        stock: 12,
        variant: "Vanilla",
        is_active: true,
    })
    .await?;

    let fetched_product = Product::find_or_fail(product.id).await?;
    assert_eq!(fetched_product.name, "Whey Protein");
    assert_eq!(fetched_product.category, "supplement");
    assert_eq!(fetched_product.description.as_deref(), Some("2lb vanilla tub"));
    assert_eq!(fetched_product.price_cents, 4500);
    assert_eq!(fetched_product.stock, 12);
    assert_eq!(fetched_product.variant.as_deref(), Some("Vanilla"));
    assert_eq!(fetched_product.image_url, None);
    assert!(fetched_product.is_active);

    let package = create!(ServicePackage {
        name: "Monthly Membership",
        package_type: "membership",
        duration_days: 30,
        price_cents: 5000,
        is_active: true,
    })
    .await?;

    let fetched_package = ServicePackage::find_or_fail(package.id).await?;
    assert_eq!(fetched_package.name, "Monthly Membership");
    assert_eq!(fetched_package.package_type, "membership");
    assert_eq!(fetched_package.description, None);
    assert_eq!(fetched_package.duration_days, 30);
    assert_eq!(fetched_package.price_cents, 5000);
    assert!(fetched_package.is_active);

    let starts_at: Timestamp = laravel::now().into();
    let subscription = create!(Subscription {
        user_id: user_id,
        service_package_id: package.id,
        status: "active",
        starts_at: starts_at,
    })
    .await?;

    let fetched_subscription = Subscription::find_or_fail(subscription.id).await?;
    assert_eq!(fetched_subscription.user_id, user_id);
    assert_eq!(fetched_subscription.service_package_id, package.id);
    assert_eq!(fetched_subscription.status, "active");
    assert!(fetched_subscription.starts_at.is_some());
    assert_eq!(fetched_subscription.ends_at, None);

    let order = create!(Order {
        user_id: user_id,
        total_cents: 9000,
        status: "pending",
    })
    .await?;

    let fetched_order = Order::find_or_fail(order.id).await?;
    assert_eq!(fetched_order.user_id, user_id);
    assert_eq!(fetched_order.total_cents, 9000);
    assert_eq!(fetched_order.status, "pending");

    let item = create!(OrderItem {
        order_id: order.id,
        product_id: product.id,
        quantity: 2,
        unit_price_cents: 4500,
    })
    .await?;

    let fetched_item = OrderItem::find_or_fail(item.id).await?;
    assert_eq!(fetched_item.order_id, order.id);
    assert_eq!(fetched_item.product_id, product.id);
    assert_eq!(fetched_item.quantity, 2);
    assert_eq!(fetched_item.unit_price_cents, 4500);

    let log = create!(AttendanceLog {
        user_id: user_id,
        status: "valid",
        checked_in_at: laravel::now(),
    })
    .await?;

    let fetched_log = AttendanceLog::find_or_fail(log.id).await?;
    assert_eq!(fetched_log.user_id, user_id);
    assert_eq!(fetched_log.status, "valid");

    Ok(())
}

#[laravel::test]
async fn foreign_key_constraints_reject_invalid_references(_app: Application) -> laravel::Result<()> {
    let missing_id = 999_999_999u64;

    let order_err = db::transaction(async |_| {
        create!(Order {
            user_id: missing_id,
            total_cents: 1000,
            status: "pending",
        })
        .await
    })
    .await
    .expect_err("orders.user_id must enforce users foreign key");
    assert!(
        order_err.to_string().to_lowercase().contains("foreign key"),
        "expected foreign key violation, got: {order_err}"
    );

    let sub_err = db::transaction(async |_| {
        create!(Subscription {
            user_id: missing_id,
            service_package_id: missing_id,
            status: "pending",
        })
        .await
    })
    .await
    .expect_err("subscriptions must enforce foreign keys");
    assert!(
        sub_err.to_string().to_lowercase().contains("foreign key"),
        "expected foreign key violation, got: {sub_err}"
    );

    let item_err = db::transaction(async |_| {
        create!(OrderItem {
            order_id: missing_id,
            product_id: missing_id,
            quantity: 1,
            unit_price_cents: 1000,
        })
        .await
    })
    .await
    .expect_err("order_items must enforce foreign keys");
    assert!(
        item_err.to_string().to_lowercase().contains("foreign key"),
        "expected foreign key violation, got: {item_err}"
    );

    let log_err = db::transaction(async |_| {
        create!(AttendanceLog {
            user_id: missing_id,
            status: "denied_expired",
            checked_in_at: laravel::now(),
        })
        .await
    })
    .await
    .expect_err("attendance_logs.user_id must enforce users foreign key");
    assert!(
        log_err.to_string().to_lowercase().contains("foreign key"),
        "expected foreign key violation, got: {log_err}"
    );

    Ok(())
}
