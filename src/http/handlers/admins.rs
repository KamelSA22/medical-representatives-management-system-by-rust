use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::admins::{AdminFilters, StoreAdminRequest, UpdateAdminRequest};
use crate::models::{User, UserPolicy};
use crate::services::{admin_service, user_service};

pub async fn index(Query(filters): Query<AdminFilters>) -> laravel::Result<Page> {
    let admins = admin_service::all(&filters, User::creator).await?.appends(&filters);

    Ok(inertia::render("Admins/Index", props! { admins, filters }))
}

pub async fn create() -> Page {
    inertia::render("Admins/Create", ())
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(request): Valid<StoreAdminRequest>,
) -> laravel::Result<Redirect> {
    admin_service::store(&user, request).await?;

    inertia::flash("success", "Admin created.")?;
    Ok(redirect!(index))
}

pub async fn edit(Authenticated(user): Authenticated<User>, admin: User) -> laravel::Result<Page> {
    user.authorize(UserPolicy::manage_admin, &admin).await?;

    Ok(inertia::render("Admins/Edit", props! { admin }))
}

pub async fn update(mut admin: User, Valid(request): Valid<UpdateAdminRequest>) -> laravel::Result<Redirect> {
    admin_service::update(&mut admin, &request).await?;

    inertia::flash("success", "Admin updated.")?;
    Ok(redirect!(index))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, admin: User) -> laravel::Result<Redirect> {
    user.authorize(UserPolicy::delete_admin, &admin).await?;

    user_service::destroy(admin).await?;

    inertia::flash("success", "Admin deleted.")?;
    Ok(redirect!(index))
}
