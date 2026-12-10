use laravel::model::{create, update};
use laravel::pagination::Paginator;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::events::MessageSent;
use crate::http::requests::conversations::ContactFilters;
use crate::models::{Conversation, Message, User};
use crate::support::Status;

/// The user's conversations, most recently active first.
/// Each one's `messages_count` is the number of messages the user hasn't read.
pub async fn all_for(user: &User) -> laravel::Result<Vec<Conversation>> {
    let user_id = user.id;

    Conversation::query()
        .filter(Conversation::involving(user))
        .with((Conversation::first_user, Conversation::second_user))
        .with_count(
            Conversation::messages
                .query(move |messages| messages.filter(Message::sender_id.ne(user_id) & Message::read_at.is_null())),
        )
        .order_by(Conversation::updated_at.desc())
        .get()
        .await
}

/// The active users `user` can start a conversation with.
pub async fn contacts(user: &User, filters: &ContactFilters) -> laravel::Result<Paginator<User>> {
    let contacts = User::query()
        .filter(User::id.ne(user.id) & User::status.eq(Status::Active))
        .filter(filters.name.as_deref().and_then(User::named))
        .filter(filters.role.map(|role| User::role.eq(role)))
        .order_by(User::first_name.asc())
        .order_by(User::id.asc())
        .paginate(15)
        .await?;

    Ok(contacts)
}

/// Finds the conversation between the two users, creating it the first time.
pub async fn start(user: &User, other_user_id: u64) -> laravel::Result<Conversation> {
    if other_user_id == user.id {
        invalid!(user_id => "You can't start a conversation with yourself.");
    }

    let other = User::find_or_fail(other_user_id).await?;

    Conversation::between(user, &other).await
}

/// Loads a conversation with its messages and marks the messages `reader` hasn't seen as read.
pub async fn open_for(reader: &User, conversation: &mut Conversation) -> laravel::Result<()> {
    conversation.mark_read_by(reader).await?;
    conversation
        .load((
            Conversation::first_user,
            Conversation::second_user,
            Conversation::messages.query(|messages| messages.order_by(Message::id.asc())),
        ))
        .await
}

pub async fn send(conversation: &mut Conversation, sender: &User, body: &str) -> laravel::Result<Message> {
    let message = create!(conversation.messages() { sender_id: sender.id, body }).await?;
    update!(conversation {
        updated_at: laravel::now()
    })
    .await?;

    MessageSent {
        conversation_id: conversation.id,
        recipient_id: conversation.other_participant_id(sender),
        message: message.clone(),
    }
    .dispatch()
    .await?;

    Ok(message)
}
