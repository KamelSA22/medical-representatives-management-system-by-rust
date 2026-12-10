use laravel::event::Event;

use crate::models::{Message, Ticket, TicketMessage};

#[derive(Event)]
#[event(broadcast(private = "conversations.{conversation_id}", private = "users.{recipient_id}"))]
pub struct MessageSent {
    pub conversation_id: u64,
    pub recipient_id: u64,
    pub message: Message,
}

#[derive(Event)]
#[event(broadcast(private = "users.{supervisor_id}"))]
pub struct TicketOpened {
    pub supervisor_id: u64,
    pub ticket: Ticket,
}

#[derive(Event)]
#[event(broadcast(private = "tickets.{ticket_id}", private = "users.{recipient_id}"))]
pub struct TicketReplied {
    pub ticket_id: u64,
    pub recipient_id: u64,
    pub message: TicketMessage,
}
