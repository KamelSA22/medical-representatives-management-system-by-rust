use laravel::prelude::*;

use crate::http::requests::tickets::OpenTicketRequest;
use crate::models::{Ticket, TicketPolicy, User};
use crate::services::ticket_service;

pub mod messages;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Vec<Ticket>>> {
    let tickets = ticket_service::opened_by(&user).await?;

    Ok(Json(tickets))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(request): Valid<OpenTicketRequest>,
) -> laravel::Result<(StatusCode, Json<Ticket>)> {
    let ticket = ticket_service::open(&user, request).await?;

    Ok((StatusCode::CREATED, Json(ticket)))
}

pub async fn show(Authenticated(user): Authenticated<User>, mut ticket: Ticket) -> laravel::Result<Json<Ticket>> {
    user.authorize(TicketPolicy::view, &ticket).await?;

    ticket_service::open_for(&user, &mut ticket, Ticket::supervisor).await?;

    Ok(Json(ticket))
}
