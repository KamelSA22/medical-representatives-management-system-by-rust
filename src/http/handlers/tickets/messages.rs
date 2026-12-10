use laravel::prelude::*;

use crate::http::handlers::tickets;
use crate::http::requests::tickets::ReplyToTicketRequest;
use crate::models::{Ticket, User};
use crate::services::ticket_service;

pub async fn store(
    Authenticated(user): Authenticated<User>,
    ticket: Ticket,
    Valid(request): Valid<ReplyToTicketRequest>,
) -> laravel::Result<Redirect> {
    ticket_service::reply(&ticket, &user, &request.body).await?;

    Ok(redirect!(tickets::show, &ticket))
}
