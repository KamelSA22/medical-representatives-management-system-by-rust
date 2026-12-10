use laravel::auth::Passwords;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::handlers::sessions;
use crate::http::requests::auth::{ResetLinkQuery, ResetPasswordRequest};
use crate::models::User;

#[laravel::auth::page(reset_password)]
pub async fn create(Params(token): Params<String>, Query(ResetLinkQuery { email }): Query<ResetLinkQuery>) -> Page {
    inertia::render("Auth/ResetPassword", props! { token, email })
}

pub async fn store(
    passwords: Passwords<User>,
    Valid(request): Valid<ResetPasswordRequest>,
) -> laravel::Result<Redirect> {
    passwords
        .reset(&request.email, &request.token, &request.password)
        .await?;

    Ok(redirect!(sessions::create).with("status", "Your password has been reset."))
}
