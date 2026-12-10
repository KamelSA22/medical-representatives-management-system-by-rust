use laravel::broadcast::Channels;
use laravel::prelude::*;

use crate::models::{Conversation, Ticket, User};

pub fn routes(channel: &mut Channels) {
    channel.private("users.{user}", user_channel);
    channel.private("conversations.{conversation}", conversation_channel);
    channel.private("tickets.{ticket}", ticket_channel);
}

async fn user_channel(Params(id): Params<u64>, user: Authenticated<User>) -> bool {
    user.id == id
}

async fn conversation_channel(conversation: Conversation, user: Authenticated<User>) -> bool {
    conversation.is_participant(&user)
}

async fn ticket_channel(ticket: Ticket, user: Authenticated<User>) -> bool {
    ticket.is_participant(&user)
}
