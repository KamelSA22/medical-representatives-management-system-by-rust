use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::supervisors::{StoreSupervisorRequest, SupervisorFilters, UpdateSupervisorRequest};
use crate::models::{User, UserPolicy};
use crate::services::{supervisor_service, user_service};

pub async fn index(Query(filters): Query<SupervisorFilters>) -> laravel::Result<Page> {
    let supervisors = supervisor_service::all(&filters, (User::supervisor_profile, User::creator))
        .await?
        .appends(&filters);

    Ok(inertia::render("Supervisors/Index", props! { supervisors, filters }))
}

pub async fn create() -> Page {
    inertia::render("Supervisors/Create", ())
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(request): Valid<StoreSupervisorRequest>,
) -> laravel::Result<Redirect> {
    supervisor_service::store(&user, &request).await?;

    inertia::flash("success", "Supervisor created.")?;
    Ok(redirect!(index))
}

pub async fn edit(Authenticated(user): Authenticated<User>, supervisor: User) -> laravel::Result<Page> {
    user.authorize(UserPolicy::manage_supervisor, &supervisor).await?;

    let supervisor = user_service::find(supervisor.id, User::supervisor_profile).await?;

    Ok(inertia::render("Supervisors/Edit", props! { supervisor }))
}

pub async fn update(mut supervisor: User, Valid(request): Valid<UpdateSupervisorRequest>) -> laravel::Result<Redirect> {
    supervisor_service::update(&mut supervisor, &request).await?;

    inertia::flash("success", "Supervisor updated.")?;
    Ok(redirect!(index))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, supervisor: User) -> laravel::Result<Redirect> {
    user.authorize(UserPolicy::manage_supervisor, &supervisor).await?;

    user_service::destroy(supervisor).await?;

    inertia::flash("success", "Supervisor deleted.")?;
    Ok(redirect!(index))
}
