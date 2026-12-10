use laravel::auth::{Access, policy};
use laravel::db::Condition;
use laravel::model::{BelongsTo, HasMany, create, model, update};
use laravel::time::Timestamp;

use crate::models::User;

/// A private chat between two users, stored once per pair with the smaller user ID first.
#[model]
pub struct Conversation {
    pub id: u64,
    pub first_user_id: u64,
    pub second_user_id: u64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to(foreign_key = "first_user_id")]
    pub first_user: BelongsTo<User>,
    #[belongs_to(foreign_key = "second_user_id")]
    pub second_user: BelongsTo<User>,
    #[has_many]
    pub messages: HasMany<Message>,
}

impl Conversation {
    pub async fn between(user: &User, other: &User) -> laravel::Result<Conversation> {
        let (first_user_id, second_user_id) = if user.id < other.id {
            (user.id, other.id)
        } else {
            (other.id, user.id)
        };

        Conversation::first_or_create(
            Conversation::first_user_id.eq(first_user_id) & Conversation::second_user_id.eq(second_user_id),
            create!(Conversation {
                first_user_id,
                second_user_id
            }),
        )
        .await
    }

    pub fn involving(user: &User) -> Condition {
        Conversation::first_user_id.eq(user.id) | Conversation::second_user_id.eq(user.id)
    }

    pub fn is_participant(&self, user: &User) -> bool {
        self.first_user_id == user.id || self.second_user_id == user.id
    }

    pub fn other_participant_id(&self, user: &User) -> u64 {
        if self.first_user_id == user.id {
            self.second_user_id
        } else {
            self.first_user_id
        }
    }

    pub async fn mark_read_by(&self, user: &User) -> laravel::Result<()> {
        let unread = self
            .messages()
            .filter(Message::sender_id.ne(user.id) & Message::read_at.is_null());

        update!(unread {
            read_at: laravel::now()
        })
        .await?;

        Ok(())
    }
}

#[model]
pub struct Message {
    pub id: u64,
    pub conversation_id: u64,
    pub sender_id: u64,
    pub body: String,
    pub read_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub conversation: BelongsTo<Conversation>,
    #[belongs_to(foreign_key = "sender_id")]
    pub sender: BelongsTo<User>,
}

pub struct ConversationPolicy;

#[policy]
impl ConversationPolicy {
    pub fn participate(user: &User, conversation: &Conversation) -> Access {
        if conversation.is_participant(user) {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}
