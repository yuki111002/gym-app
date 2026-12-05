use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct AttendanceLog {
    pub id: u64,
    pub user_id: u64,
    pub status: String, // "valid" | "denied_expired"
    pub checked_in_at: Timestamp,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
