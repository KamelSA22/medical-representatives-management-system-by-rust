use laravel::auth::Passwords;
use laravel::inertia::{self, Page};
use laravel::prelude::*;

use crate::http::requests::auth::ForgotPasswordRequest;
use crate::models::User;

pub async fn create() -> Page {
    inertia::render("Auth/ForgotPassword", ())
}

pub async fn store(
    passwords: Passwords<User>,
    Valid(request): Valid<ForgotPasswordRequest>,
) -> laravel::Result<Redirect> {
    passwords.send_reset_link(&request.email).await?;

    Ok(Redirect::back().with("status", "If that email has an account, we've sent it a reset link."))
}
