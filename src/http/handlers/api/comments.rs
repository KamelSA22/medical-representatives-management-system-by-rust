use laravel::prelude::*;

use crate::http::requests::comments::StoreCommentRequest;
use crate::models::{Comment, User};
use crate::services::comment_service;

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(request): Valid<StoreCommentRequest>,
) -> laravel::Result<(StatusCode, Json<Comment>)> {
    let comment = comment_service::store(&user, request).await?;

    Ok((StatusCode::CREATED, Json(comment)))
}
