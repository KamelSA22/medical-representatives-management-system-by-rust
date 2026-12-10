use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::settings::UpdateSettingsRequest;
use crate::services::setting_service;

pub async fn edit() -> laravel::Result<Page> {
    let settings = setting_service::current().await?;

    Ok(inertia::render("Settings/Edit", props! { settings }))
}

pub async fn update(Valid(request): Valid<UpdateSettingsRequest>) -> laravel::Result<Redirect> {
    setting_service::update(&request).await?;

    inertia::flash("success", "Settings updated.")?;
    Ok(redirect!(edit))
}
