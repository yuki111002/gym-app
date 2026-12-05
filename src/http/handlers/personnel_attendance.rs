use std::collections::{HashMap, HashSet};

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::models::{AttendanceLog, User};
use crate::support::attendance_token;

#[laravel::query]
pub struct AttendanceFilters {
    pub date: Option<String>,
    pub status: Option<String>,
}

#[derive(Serialize)]
pub struct PersonnelAttendanceRow {
    pub id: u64,
    pub user_id: u64,
    pub member_name: String,
    pub member_email: String,
    pub status: String,
    pub checked_in_at: Timestamp,
}

#[derive(Serialize)]
pub struct AttendanceCounts {
    pub all: usize,
    pub valid: usize,
    pub denied_expired: usize,
}

#[derive(Serialize)]
pub struct AppliedAttendanceFilters {
    pub date: String,
    pub status: String,
}

pub async fn index(
    Authenticated(_user): Authenticated<User>,
    Query(filters): Query<AttendanceFilters>,
) -> laravel::Result<Page> {
    let qr_date = attendance_token::current_date_iso();
    let qr_token = attendance_token::current_token();

    let raw_logs = AttendanceLog::query()
        .order_by(AttendanceLog::checked_in_at.desc())
        .order_by(AttendanceLog::id.desc())
        .limit(200)
        .get()
        .await?;

    let user_ids: Vec<u64> = raw_logs
        .iter()
        .map(|log| log.user_id)
        .collect::<HashSet<_>>()
        .into_iter()
        .collect();

    let users: HashMap<u64, User> = if user_ids.is_empty() {
        HashMap::new()
    } else {
        User::find_many(user_ids)
            .await?
            .into_iter()
            .map(|user| (user.id, user))
            .collect()
    };

    let all_rows: Vec<PersonnelAttendanceRow> = raw_logs
        .into_iter()
        .map(|log| {
            let user = users.get(&log.user_id);
            PersonnelAttendanceRow {
                id: log.id,
                user_id: log.user_id,
                member_name: user.map_or_else(|| format!("Member #{}", log.user_id), |u| u.name.clone()),
                member_email: user.map_or_else(String::new, |u| u.email.clone()),
                status: log.status,
                checked_in_at: log.checked_in_at,
            }
        })
        .collect();

    let date_filter = filters.date.as_deref().unwrap_or("").trim().to_string();
    let status_filter = match filters.status.as_deref() {
        Some("valid") => "valid",
        Some("denied_expired") => "denied_expired",
        _ => "all",
    };

    let date_filtered: Vec<PersonnelAttendanceRow> = all_rows
        .into_iter()
        .filter(|row| date_filter.is_empty() || row.checked_in_at.format("%Y-%m-%d") == date_filter)
        .collect();

    let counts = AttendanceCounts {
        all: date_filtered.len(),
        valid: date_filtered.iter().filter(|row| row.status == "valid").count(),
        denied_expired: date_filtered
            .iter()
            .filter(|row| row.status == "denied_expired")
            .count(),
    };

    let logs: Vec<PersonnelAttendanceRow> = date_filtered
        .into_iter()
        .filter(|row| status_filter == "all" || row.status == status_filter)
        .collect();

    let filters = AppliedAttendanceFilters {
        date: date_filter,
        status: status_filter.to_string(),
    };

    Ok(inertia::render(
        "Personnel/Attendance",
        props! { qr_token, qr_date, logs, counts, filters },
    ))
}
