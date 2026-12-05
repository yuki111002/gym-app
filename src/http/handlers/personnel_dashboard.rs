use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::models::{ServicePackage, Subscription, User};

#[laravel::query]
pub struct ClientMonitorFilters {
    pub search: Option<String>,
    pub status: Option<String>,
}

#[derive(Serialize)]
pub struct ClientRow {
    pub user_id: u64,
    pub name: String,
    pub email: String,
    pub subscription_id: Option<u64>,
    pub status: String,
    pub package_name: Option<String>,
    pub package_type: Option<String>,
    pub duration_days: Option<i32>,
    pub starts_at: Option<Timestamp>,
    pub ends_at: Option<Timestamp>,
}

#[derive(Serialize)]
pub struct StatusCounts {
    pub all: usize,
    pub active: usize,
    pub pending: usize,
    pub expired: usize,
}

#[derive(Serialize)]
pub struct AppliedFilters {
    pub search: String,
    pub status: String,
}

pub async fn clients(user: Authenticated<User>, filters: Query<ClientMonitorFilters>) -> laravel::Result<Page> {
    show(user, filters).await
}

pub async fn show(
    Authenticated(_user): Authenticated<User>,
    Query(filters): Query<ClientMonitorFilters>,
) -> laravel::Result<Page> {
    let members = User::query()
        .filter(User::role.eq("member"))
        .order_by(User::name)
        .order_by(User::id)
        .get()
        .await?;

    let subscriptions = Subscription::query()
        .order_by(Subscription::created_at.desc())
        .order_by(Subscription::id.desc())
        .get()
        .await?;

    let packages: HashMap<u64, ServicePackage> = ServicePackage::all()
        .await?
        .into_iter()
        .map(|package| (package.id, package))
        .collect();

    let mut latest_by_user: HashMap<u64, Subscription> = HashMap::new();
    for subscription in subscriptions {
        latest_by_user.entry(subscription.user_id).or_insert(subscription);
    }

    let all_rows: Vec<ClientRow> = members
        .into_iter()
        .map(|member| match latest_by_user.remove(&member.id) {
            Some(subscription) => {
                let package = packages.get(&subscription.service_package_id);
                ClientRow {
                    user_id: member.id,
                    name: member.name,
                    email: member.email,
                    subscription_id: Some(subscription.id),
                    status: subscription.status,
                    package_name: package.map(|p| p.name.clone()),
                    package_type: package.map(|p| p.package_type.clone()),
                    duration_days: package.map(|p| p.duration_days),
                    starts_at: subscription.starts_at,
                    ends_at: subscription.ends_at,
                }
            }
            None => ClientRow {
                user_id: member.id,
                name: member.name,
                email: member.email,
                subscription_id: None,
                status: "none".to_string(),
                package_name: None,
                package_type: None,
                duration_days: None,
                starts_at: None,
                ends_at: None,
            },
        })
        .collect();

    let counts = StatusCounts {
        all: all_rows.len(),
        active: all_rows.iter().filter(|row| row.status == "active").count(),
        pending: all_rows.iter().filter(|row| row.status == "pending").count(),
        expired: all_rows.iter().filter(|row| row.status == "expired").count(),
    };

    let search_text = filters.search.as_deref().unwrap_or("").trim().to_string();
    let search_lower = search_text.to_lowercase();
    let status_filter = match filters.status.as_deref() {
        Some("active") => "active",
        Some("pending") => "pending",
        Some("expired") => "expired",
        _ => "all",
    };

    let clients: Vec<ClientRow> = all_rows
        .into_iter()
        .filter(|row| {
            let matches_status = status_filter == "all" || row.status == status_filter;
            let matches_search = search_lower.is_empty()
                || row.name.to_lowercase().contains(&search_lower)
                || row.email.to_lowercase().contains(&search_lower);

            matches_status && matches_search
        })
        .collect();

    let filters = AppliedFilters {
        search: search_text,
        status: status_filter.to_string(),
    };

    Ok(inertia::render(
        "Dashboard/Personnel",
        props! { clients, counts, filters },
    ))
}
