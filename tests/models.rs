use app::models::{AttendanceLog, Order, OrderItem, Product, ServicePackage, Subscription, User, UserFactory};
use laravel::model::{Column, Model};
use laravel::time::Timestamp;

fn assert_column<M: Model, T>(col: Column<M, T>, expected: &str) {
    assert_eq!(col.name(), expected);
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
