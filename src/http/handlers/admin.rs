use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::index_admin::IndexAdminRequest;
use crate::http::requests::store_admin::StoreAdminRequest;
use crate::http::requests::update_admin::UpdateAdminRequest;
use crate::models::{Admin, User};
use crate::services::admin_service;

pub async fn index(Query(request): Query<IndexAdminRequest>) -> laravel::Result<Page> {
    let admins = admin_service::all(&request).await?.appends(&request);

    Ok(inertia::render("Admin/Index", props! {admins}))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(request): Valid<StoreAdminRequest>,
) -> laravel::Result<Redirect> {
    admin_service::store(request, &user).await?;
    Ok(redirect!(index))
}

pub async fn update(admin: Admin, Valid(request): Valid<UpdateAdminRequest>) -> laravel::Result<Redirect> {
    admin_service::update(admin, request).await?;
    Ok(redirect!(index))
}
