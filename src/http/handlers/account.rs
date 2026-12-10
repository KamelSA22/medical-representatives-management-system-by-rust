use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::account::UpdateAccountRequest;
use crate::models::User;
use crate::services::user_service;

pub async fn show(Authenticated(user): Authenticated<User>) -> Page {
    inertia::render("Account/Show", props! { user })
}

pub async fn update(
    Authenticated(mut user): Authenticated<User>,
    Valid(request): Valid<UpdateAccountRequest>,
) -> laravel::Result<Redirect> {
    user_service::update(&mut user, &request, None, request.profile_pic.as_ref()).await?;

    inertia::flash("success", "Profile updated.")?;
    Ok(redirect!(show))
}
