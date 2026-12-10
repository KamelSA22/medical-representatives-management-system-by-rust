use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

/// Where the public contact form sends its messages.
#[derive(Debug, Clone, Section)]
pub struct Contact {
    #[env("CONTACT_EMAIL", default = "hello@example.com")]
    pub email: String,
}
