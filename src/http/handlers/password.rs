use laravel::auth::Auth;
use laravel::inertia::{self, Page};
use laravel::prelude::*;

use crate::http::requests::account::UpdatePasswordRequest;
use crate::models::User;

pub async fn edit() -> Page {
    inertia::render("Account/Password", ())
}

pub async fn update(auth: Auth<User>, Valid(request): Valid<UpdatePasswordRequest>) -> laravel::Result<Redirect> {
    auth.update_password(&request.password).await?;

    inertia::flash("success", "Password changed.")?;
    Ok(redirect!(edit))
}
