use laravel::prelude::*;
use serde::Serialize;
use serde_json::json;

use crate::http::requests::auth::LoginRequest;
use crate::models::User;
use crate::services::api_token_service;

#[derive(Serialize)]
pub struct IssuedToken {
    token: String,
    token_type: &'static str,
    user: User,
}

pub async fn store(Valid(request): Valid<LoginRequest>) -> laravel::Result<Json<IssuedToken>> {
    let (user, token) = api_token_service::issue(&request.email, &request.password).await?;

    Ok(Json(IssuedToken {
        token,
        token_type: "Bearer",
        user,
    }))
}

pub async fn destroy(Authenticated(mut user): Authenticated<User>) -> laravel::Result<Json<serde_json::Value>> {
    api_token_service::revoke(&mut user).await?;

    Ok(Json(json!({ "message": "Logged out." })))
}
