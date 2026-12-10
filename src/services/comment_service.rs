use laravel::model::create;

use crate::http::requests::comments::StoreCommentRequest;
use crate::models::{Comment, User};

pub async fn store(representative: &User, request: StoreCommentRequest) -> laravel::Result<Comment> {
    create!(Comment {
        representative_id: representative.id,
        ..request
    })
    .await
}
