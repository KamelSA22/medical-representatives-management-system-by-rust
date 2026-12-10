use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::tickets::{TicketFilters, UpdateTicketRequest};
use crate::models::{Ticket, TicketPolicy, User};
use crate::services::ticket_service;

pub mod messages;

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<TicketFilters>,
) -> laravel::Result<Page> {
    let tickets = ticket_service::all_for(&user, &filters, Ticket::representative)
        .await?
        .appends(&filters);

    Ok(inertia::render("Tickets/Index", props! { tickets, filters }))
}

pub async fn show(Authenticated(user): Authenticated<User>, mut ticket: Ticket) -> laravel::Result<Page> {
    user.authorize(TicketPolicy::view, &ticket).await?;

    ticket_service::open_for(&user, &mut ticket, Ticket::representative).await?;

    Ok(inertia::render("Tickets/Show", props! { ticket }))
}

pub async fn update(mut ticket: Ticket, Valid(request): Valid<UpdateTicketRequest>) -> laravel::Result<Redirect> {
    ticket_service::change_status(&mut ticket, request.status).await?;

    inertia::flash("success", "Ticket updated.")?;
    Ok(redirect!(show, &ticket))
}
