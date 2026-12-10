use laravel::inertia;
use laravel::prelude::*;

use crate::http::handlers::visits;
use crate::models::{User, Visit, VisitPolicy};
use crate::services::visit_service;

pub async fn store(Authenticated(user): Authenticated<User>, mut visit: Visit) -> laravel::Result<Redirect> {
    user.authorize(VisitPolicy::cancel, &visit).await?;

    visit_service::cancel(&mut visit).await?;

    inertia::flash("success", "Visit cancelled.")?;
    Ok(redirect!(visits::show, &visit))
}
