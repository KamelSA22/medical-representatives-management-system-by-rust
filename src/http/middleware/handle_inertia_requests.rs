use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Conversation, Message, Setting, Ticket, TicketMessage, User};

pub struct HandleInertiaRequests;

/// What the navigation bar badges count, read after the handler so opening a chat clears its badge.
#[derive(Serialize)]
struct Unread {
    messages: u64,
    ticket_messages: u64,
}

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let session = request.session().ok();
        let user: Option<User> = request.user().await?;
        let reader = user.clone();

        Ok(props! {
            settings => Setting::current().await?,
            locale => session.and_then(|session| session.get::<String>("locale")).unwrap_or_else(|| "ar".to_owned()),
            status => session.and_then(|session| session.get::<String>("status")),
            "auth.user" => user,
            unread => inertia::lazy(async move || match reader {
                Some(user) => unread_for(&user).await.map(Some),
                None => Ok(None),
            }),
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}

async fn unread_for(user: &User) -> laravel::Result<Unread> {
    let messages = Message::query()
        .filter(Message::sender_id.ne(user.id) & Message::read_at.is_null())
        .filter(Message::conversation.exists_where(Conversation::involving(user)))
        .count()
        .await?;
    let ticket_messages = TicketMessage::query()
        .filter(TicketMessage::user_id.ne(user.id) & TicketMessage::read_at.is_null())
        .filter(TicketMessage::ticket.exists_where(Ticket::involving(user)))
        .count()
        .await?;

    Ok(Unread {
        messages,
        ticket_messages,
    })
}
