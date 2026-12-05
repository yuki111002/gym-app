use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct ServicePackage {
    pub id: u64,
    pub name: String,
    pub package_type: String, // "membership" | "coaching"
    pub description: Option<String>,
    pub duration_days: i32,
    pub price_cents: i32,
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
