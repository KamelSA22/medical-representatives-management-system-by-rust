use laravel::auth::{Access, policy};
use laravel::db::Condition;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model, update};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::User;

#[derive(Clone, Copy, Debug, Default, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum TicketStatus {
    #[default]
    Open,
    InProgress,
    Closed,
}

#[model]
pub struct Ticket {
    pub id: u64,
    pub representative_id: u64,
    pub supervisor_id: Option<u64>,
    pub title: String,
    pub description: String,
    #[default]
    pub status: TicketStatus,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to(foreign_key = "representative_id")]
    pub representative: BelongsTo<User>,
    #[belongs_to(foreign_key = "supervisor_id")]
    pub supervisor: BelongsTo<Option<User>>,
    #[has_many]
    pub messages: HasMany<TicketMessage>,
}

impl Ticket {
    pub fn involving(user: &User) -> Condition {
        Ticket::representative_id.eq(user.id) | Ticket::supervisor_id.eq(user.id)
    }

    pub fn is_participant(&self, user: &User) -> bool {
        self.representative_id == user.id || self.supervisor_id == Some(user.id)
    }

    /// The participant on the other side of the ticket from `user`.
    pub fn other_participant_id(&self, user: &User) -> Option<u64> {
        if user.id == self.representative_id {
            self.supervisor_id
        } else {
            Some(self.representative_id)
        }
    }

    pub async fn mark_read_by(&self, user: &User) -> laravel::Result<()> {
        let unread = self
            .messages()
            .filter(TicketMessage::user_id.ne(user.id) & TicketMessage::read_at.is_null());

        update!(unread {
            read_at: laravel::now()
        })
        .await?;

        Ok(())
    }
}

#[model]
pub struct TicketMessage {
    pub id: u64,
    pub ticket_id: u64,
    pub user_id: u64,
    pub body: String,
    pub read_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub ticket: BelongsTo<Ticket>,
    #[belongs_to]
    pub user: BelongsTo<User>,
}

pub struct TicketPolicy;

#[policy]
impl TicketPolicy {
    pub fn view(user: &User, ticket: &Ticket) -> Access {
        if ticket.is_participant(user) {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }

    pub fn reply(user: &User, ticket: &Ticket) -> Access {
        if ticket.status == TicketStatus::Closed && ticket.is_participant(user) {
            return Access::deny("This ticket is closed.");
        }

        Self::view(user, ticket)
    }

    pub fn update(user: &User, ticket: &Ticket) -> Access {
        if ticket.supervisor_id == Some(user.id) {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}

#[factory(Ticket)]
pub struct TicketFactory;

impl TicketFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Ticket> {
        create!(Ticket {
            representative: User::factory().medical_representative(),
            supervisor: User::factory().supervisor(),
            title: fake.sentence(),
            description: fake.paragraph(),
        })
    }
}
