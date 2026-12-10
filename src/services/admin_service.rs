use laravel::model::IntoEager;
use laravel::pagination::Paginator;

use crate::http::requests::admins::{AdminFilters, StoreAdminRequest, UpdateAdminRequest};
use crate::models::{Role, User};
use crate::services::user_service;

pub async fn all(filters: &AdminFilters, relations: impl IntoEager<User>) -> laravel::Result<Paginator<User>> {
    let admins = User::query()
        .filter(User::role.is_in(Role::ADMINS.to_vec()))
        .filter(filters.name.as_deref().and_then(User::named))
        .filter(filters.email.as_deref().map(|email| User::email.contains(email)))
        .filter(filters.role.map(|role| User::role.eq(role)))
        .filter(filters.status.map(|status| User::status.eq(status)))
        .with(relations)
        .order_by(User::id.desc())
        .paginate(15)
        .await?;

    Ok(admins)
}

pub async fn store(creator: &User, request: StoreAdminRequest) -> laravel::Result<User> {
    let role = request.role;

    user_service::create(creator, role, &request, request.profile_pic.as_ref()).await
}

pub async fn update(admin: &mut User, request: &UpdateAdminRequest) -> laravel::Result<()> {
    user_service::update(admin, request, request.password.as_ref(), request.profile_pic.as_ref()).await
}
