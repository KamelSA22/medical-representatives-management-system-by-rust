use laravel::db;
use laravel::model::{IntoEager, create, update};
use laravel::pagination::Paginator;
use laravel::prelude::*;

use crate::http::requests::supervisors::{StoreSupervisorRequest, SupervisorFilters, UpdateSupervisorRequest};
use crate::models::{Role, SupervisorProfile, User};
use crate::services::user_service;
use crate::support::Status;

pub async fn all(filters: &SupervisorFilters, relations: impl IntoEager<User>) -> laravel::Result<Paginator<User>> {
    let supervisors = User::query()
        .filter(User::role.eq(Role::Supervisor))
        .filter(filters.name.as_deref().and_then(User::named))
        .filter(filters.email.as_deref().map(|email| User::email.contains(email)))
        .filter(
            filters
                .performance_rating
                .map(|rating| User::supervisor_profile.exists_where(SupervisorProfile::performance_rating.eq(rating))),
        )
        .filter(filters.status.map(|status| User::status.eq(status)))
        .with(relations)
        .order_by(User::id.desc())
        .paginate(15)
        .await?;

    Ok(supervisors)
}

/// Supervisors that a medical representative can be assigned to.
pub async fn active() -> laravel::Result<Vec<User>> {
    User::query()
        .filter(User::role.eq(Role::Supervisor))
        .filter(User::status.eq(Status::Active))
        .order_by(User::first_name.asc())
        .get()
        .await
}

pub async fn store(creator: &User, request: &StoreSupervisorRequest) -> laravel::Result<User> {
    db::transaction(async |_| {
        let supervisor = user_service::create(creator, Role::Supervisor, request, request.profile_pic.as_ref()).await?;

        create!(SupervisorProfile {
            user_id: supervisor.id,
            performance_rating: request.performance_rating,
        })
        .await?;

        Ok(supervisor)
    })
    .await
}

pub async fn update(supervisor: &mut User, request: &UpdateSupervisorRequest) -> laravel::Result<()> {
    db::transaction(async |_| {
        user_service::update(
            supervisor,
            request,
            request.password.as_ref(),
            request.profile_pic.as_ref(),
        )
        .await?;

        update!(supervisor.supervisor_profile() { performance_rating: request.performance_rating }).await?;

        Ok(())
    })
    .await
}
