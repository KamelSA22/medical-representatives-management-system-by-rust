use laravel::mail::Mailable;

/// A message sent from the public website's contact form.
#[derive(Mailable)]
#[mail(subject = "New contact message from {name}")]
pub struct ContactMessage {
    pub name: String,
    #[mail(reply_to)]
    pub email: String,
    pub phone: String,
    pub message: String,
}
