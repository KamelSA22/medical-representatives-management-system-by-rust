use laravel::inertia;
use laravel::prelude::*;

use crate::http::requests::website::ContactRequest;
use crate::services::website_service;

pub async fn store(Valid(request): Valid<ContactRequest>) -> laravel::Result<Redirect> {
    website_service::send_contact_message(request).await?;

    inertia::flash("success", "Your message has been sent.")?;
    Ok(Redirect::back())
}
