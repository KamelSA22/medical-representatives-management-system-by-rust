use serde::Serialize;

use crate::models::{Ticket, TicketPolicy, TicketStatus};

#[laravel::query]
#[derive(Serialize)]
pub struct TicketFilters {
    pub status: Option<TicketStatus>,
}

#[laravel::input(fills = Ticket)]
#[validate(authenticated)]
pub struct OpenTicketRequest {
    #[validate(required, max_length(255))]
    pub title: String,
    #[validate(required, max_length(5000))]
    pub description: String,
}

#[laravel::input]
#[validate(authorize(TicketPolicy::update, route("ticket")))]
pub struct UpdateTicketRequest {
    pub status: TicketStatus,
}

#[laravel::input]
#[validate(authorize(TicketPolicy::reply, route("ticket")))]
pub struct ReplyToTicketRequest {
    #[validate(required, max_length(5000))]
    pub body: String,
}
