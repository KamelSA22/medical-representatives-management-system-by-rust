use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::visits::{StoreVisitRequest, VisitFilters};
use crate::models::{Doctor, User, Visit, VisitPolicy};
use crate::services::{doctor_service, sample_service, visit_service};

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<VisitFilters>,
) -> laravel::Result<Page> {
    let visits = visit_service::all(&user, &filters, (Visit::doctor, Visit::representative))
        .await?
        .appends(&filters);

    Ok(inertia::render("Visits/Index", props! { visits, filters }))
}

pub async fn create() -> laravel::Result<Page> {
    let doctors = doctor_service::list(Doctor::specialty).await?;
    let samples = sample_service::in_stock().await?;

    Ok(inertia::render("Visits/Create", props! { doctors, samples }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(request): Valid<StoreVisitRequest>,
) -> laravel::Result<Redirect> {
    visit_service::store(&user, &request).await?;

    inertia::flash("success", "Visit scheduled.")?;
    Ok(redirect!(index))
}

pub async fn show(Authenticated(user): Authenticated<User>, visit: Visit) -> laravel::Result<Page> {
    user.authorize(VisitPolicy::view, &visit).await?;

    let relations = (
        Visit::doctor.with(Doctor::specialty),
        Visit::representative,
        Visit::samples,
    );
    let visit = visit_service::find(visit.id, relations).await?;

    Ok(inertia::render("Visits/Show", props! { visit }))
}

pub async fn cancel(Authenticated(user): Authenticated<User>, mut visit: Visit) -> laravel::Result<Redirect> {
    user.authorize(VisitPolicy::cancel, &visit).await?;

    visit_service::cancel(&mut visit).await?;

    inertia::flash("success", "Visit cancelled.")?;
    Ok(redirect!(show, &visit))
}
