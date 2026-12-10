use laravel::prelude::*;

use crate::http::handlers::conversations;
use crate::http::requests::conversations::SendMessageRequest;
use crate::models::{Conversation, User};
use crate::services::conversation_service;

pub async fn store(
    Authenticated(user): Authenticated<User>,
    mut conversation: Conversation,
    Valid(request): Valid<SendMessageRequest>,
) -> laravel::Result<Redirect> {
    conversation_service::send(&mut conversation, &user, &request.body).await?;

    Ok(redirect!(conversations::show, &conversation))
}
