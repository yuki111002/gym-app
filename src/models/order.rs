use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Order {
    pub id: u64,
    pub user_id: u64,
    pub total_cents: i32,
    pub status: String, // "pending" | "paid" | "picked_up" | "cancelled"
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct OrderItem {
    pub id: u64,
    pub order_id: u64,
    pub product_id: u64,
    pub quantity: i32,
    pub unit_price_cents: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
