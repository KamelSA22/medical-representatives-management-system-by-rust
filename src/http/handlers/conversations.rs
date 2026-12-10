use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::conversations::{ContactFilters, StartConversationRequest};
use crate::models::{Conversation, ConversationPolicy, User};
use crate::services::conversation_service;

pub mod messages;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let conversations = conversation_service::all_for(&user).await?;

    Ok(inertia::render("Conversations/Index", props! { conversations }))
}

pub async fn create(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<ContactFilters>,
) -> laravel::Result<Page> {
    let contacts = conversation_service::contacts(&user, &filters).await?.appends(&filters);

    Ok(inertia::render("Conversations/Create", props! { contacts, filters }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(request): Valid<StartConversationRequest>,
) -> laravel::Result<Redirect> {
    let conversation = conversation_service::start(&user, request.user_id).await?;

    Ok(redirect!(show, &conversation))
}

pub async fn show(Authenticated(user): Authenticated<User>, mut conversation: Conversation) -> laravel::Result<Page> {
    user.authorize(ConversationPolicy::participate, &conversation).await?;

    conversation_service::open_for(&user, &mut conversation).await?;
    let conversations = conversation_service::all_for(&user).await?;

    Ok(inertia::render(
        "Conversations/Show",
        props! { conversation, conversations },
    ))
}
