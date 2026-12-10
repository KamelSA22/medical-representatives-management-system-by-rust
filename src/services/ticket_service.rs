use laravel::model::{IntoEager, create, update};
use laravel::pagination::Paginator;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::events::{TicketOpened, TicketReplied};
use crate::http::requests::tickets::{OpenTicketRequest, TicketFilters};
use crate::models::{Ticket, TicketMessage, TicketStatus, User};

/// The tickets `user` takes part in. Closed tickets are hidden unless asked for.
pub async fn all_for(
    user: &User,
    filters: &TicketFilters,
    relations: impl IntoEager<Ticket>,
) -> laravel::Result<Paginator<Ticket>> {
    let status = match filters.status {
        Some(status) => Ticket::status.eq(status),
        None => Ticket::status.ne(TicketStatus::Closed),
    };

    let tickets = Ticket::query()
        .filter(Ticket::involving(user) & status)
        .with(relations)
        .order_by(Ticket::id.desc())
        .paginate(15)
        .await?;

    Ok(tickets)
}

/// The tickets a medical representative opened, newest first.
pub async fn opened_by(representative: &User) -> laravel::Result<Vec<Ticket>> {
    Ticket::query()
        .filter(Ticket::representative_id.eq(representative.id))
        .order_by(Ticket::id.desc())
        .get()
        .await
}

/// Loads a ticket with its messages and marks the messages `reader` hasn't seen as read.
pub async fn open_for(reader: &User, ticket: &mut Ticket, relations: impl IntoEager<Ticket>) -> laravel::Result<()> {
    ticket.mark_read_by(reader).await?;
    ticket.load(relations).await?;
    ticket
        .load(
            Ticket::messages
                .query(|messages| messages.order_by(TicketMessage::id.asc()))
                .with(TicketMessage::user),
        )
        .await
}

/// Opens a ticket addressed to the representative's supervisor.
pub async fn open(representative: &User, request: OpenTicketRequest) -> laravel::Result<Ticket> {
    let profile = representative.representative_profile().first().await?;
    let Some(supervisor_id) = profile.and_then(|profile| profile.supervisor_id) else {
        invalid!(title => "You don't have a supervisor to send tickets to yet.");
    };

    let ticket = create!(Ticket {
        representative_id: representative.id,
        supervisor_id,
        ..request
    })
    .await?;

    TicketOpened {
        supervisor_id,
        ticket: ticket.clone(),
    }
    .dispatch()
    .await?;

    Ok(ticket)
}

pub async fn reply(ticket: &Ticket, author: &User, body: &str) -> laravel::Result<TicketMessage> {
    let message = create!(ticket.messages() { user_id: author.id, body }).await?;

    if let Some(recipient_id) = ticket.other_participant_id(author) {
        TicketReplied {
            ticket_id: ticket.id,
            recipient_id,
            message: message.clone(),
        }
        .dispatch()
        .await?;
    }

    Ok(message)
}

pub async fn change_status(ticket: &mut Ticket, status: TicketStatus) -> laravel::Result<()> {
    update!(ticket { status }).await
}
