use laravel::auth::Authenticated;
use laravel::inertia::{self, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::http::handlers::{dashboard, personnel_attendance};
use crate::models::{AttendanceLog, Subscription, User};
use crate::support::attendance_token;

#[laravel::input]
#[validate(authenticated)]
pub struct CheckInInput {
    #[validate(required, max_length(128))]
    pub token: String,
}

pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Response> {
    if user.is_personnel() {
        return Ok(redirect!(personnel_attendance::index).into_response());
    }

    let logs = AttendanceLog::query()
        .filter(AttendanceLog::user_id.eq(user.id))
        .order_by(AttendanceLog::checked_in_at.desc())
        .order_by(AttendanceLog::id.desc())
        .limit(20)
        .get()
        .await?;

    let subscription = dashboard::latest_member_subscription(user.id).await?;

    Ok(inertia::render("Attendance/Scan", props! { logs, subscription }).into_response())
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<CheckInInput>,
) -> laravel::Result<Redirect> {
    if !attendance_token::is_valid_today(&form.token) {
        invalid!(token => "Invalid or expired check-in QR code. Please scan today's front-desk code.");
    }

    let now = laravel::now().timestamp();
    let has_active_subscription = Subscription::query()
        .filter(Subscription::user_id.eq(user.id) & Subscription::status.eq("active") & Subscription::ends_at.gt(now))
        .exists()
        .await?;

    let (status, message) = if has_active_subscription {
        ("valid", "Check-in confirmed! Enjoy your workout.")
    } else {
        (
            "denied_expired",
            "Check-in denied: no active membership found. Please avail or renew a package.",
        )
    };

    create!(AttendanceLog {
        user_id: user.id,
        status: status,
        checked_in_at: now,
    })
    .await?;

    inertia::flash("check_in_status", status)?;
    inertia::flash("check_in_message", message)?;

    Ok(redirect!(show))
}
