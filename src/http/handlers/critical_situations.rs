use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::insights::CriticalSituationFilters;
use crate::services::critical_situation_service;

pub async fn index(Query(filters): Query<CriticalSituationFilters>) -> laravel::Result<Page> {
    let overdue = critical_situation_service::overdue(filters.days).await?;
    let never_visited = critical_situation_service::never_visited().await?;

    Ok(inertia::render(
        "CriticalSituations/Index",
        props! { filters, overdue, never_visited },
    ))
}
