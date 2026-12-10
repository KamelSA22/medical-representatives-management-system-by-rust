use laravel::prelude::*;

use crate::http::requests::tickets::ReplyToTicketRequest;
use crate::models::{Ticket, TicketMessage, User};
use crate::services::ticket_service;

pub async fn store(
    Authenticated(user): Authenticated<User>,
    ticket: Ticket,
    Valid(request): Valid<ReplyToTicketRequest>,
) -> laravel::Result<(StatusCode, Json<TicketMessage>)> {
    let message = ticket_service::reply(&ticket, &user, &request.body).await?;

    Ok((StatusCode::CREATED, Json(message)))
}
