use laravel::mail;

use crate::config::services::Contact;
use crate::http::requests::website::ContactRequest;
use crate::mail::ContactMessage;

pub async fn send_contact_message(request: ContactRequest) -> laravel::Result<()> {
    let recipient = laravel::config().section::<Contact>().email.clone();

    mail::to(recipient)
        .queue(ContactMessage {
            name: request.name,
            email: request.email,
            phone: request.phone,
            message: request.message,
        })
        .await
}
