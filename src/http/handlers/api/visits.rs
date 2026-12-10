use laravel::prelude::*;

use crate::http::requests::visits::ReportVisitRequest;
use crate::models::{Doctor, User, Visit, VisitPolicy};
use crate::services::visit_service;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Vec<Visit>>> {
    let visits = visit_service::today_for(&user, (Visit::doctor.with(Doctor::specialty), Visit::samples)).await?;

    Ok(Json(visits))
}

pub async fn show(Authenticated(user): Authenticated<User>, visit: Visit) -> laravel::Result<Json<Visit>> {
    user.authorize(VisitPolicy::view, &visit).await?;

    let visit = visit_service::find(visit.id, (Visit::doctor.with(Doctor::specialty), Visit::samples)).await?;

    Ok(Json(visit))
}

pub async fn update(mut visit: Visit, Valid(request): Valid<ReportVisitRequest>) -> laravel::Result<Json<Visit>> {
    visit_service::report(&mut visit, &request).await?;

    Ok(Json(visit))
}
