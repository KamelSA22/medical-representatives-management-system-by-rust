//! Bearer tokens for the medical representatives' mobile app.

use laravel::hash::{self, Password};
use laravel::model::update;
use laravel::str;
use laravel::validation::invalid;

use crate::http::guards::ApiTokens;
use crate::models::User;

/// Checks the credentials and returns a new token, replacing the user's previous one.
pub async fn issue(email: &str, password: &Password) -> laravel::Result<(User, String)> {
    let Some(mut user) = User::first_where(User::email.eq(email)).await? else {
        invalid!(email => "These credentials do not match our records.");
    };

    if !hash::check(password, &user.password).await {
        invalid!(email => "These credentials do not match our records.");
    }

    if !user.is_active() || !user.is_medical_representative() {
        invalid!(email => "This account can't use the mobile app.");
    }

    let token = str::random(60);
    update!(user {
        api_token: ApiTokens::hash(&token)
    })
    .await?;

    Ok((user, token))
}

pub async fn revoke(user: &mut User) -> laravel::Result<()> {
    update!(user {
        api_token: None::<String>
    })
    .await
}
