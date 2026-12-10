use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::insights::ReportFilters;
use crate::services::report_service;

pub async fn index(Query(filters): Query<ReportFilters>) -> laravel::Result<Page> {
    let report = report_service::build(&filters).await?;

    Ok(inertia::render("Reports/Index", props! { filters, report }))
}
