use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Product {
    pub id: u64,
    pub name: String,
    pub category: String, // "merch" | "supplement"
    pub description: Option<String>,
    pub price_cents: i32,
    pub stock: i32,
    pub variant: Option<String>,
    pub image_url: Option<String>,
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
