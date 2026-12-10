use laravel::inertia::{self, Page};
use laravel::prelude::*;

use crate::models::User;
use crate::services::dashboard_service;

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    if user.is_supervisor() {
        let dashboard = dashboard_service::for_supervisor(&user).await?;
        return Ok(inertia::render("Dashboard/Supervisor", dashboard));
    }

    let dashboard = dashboard_service::for_admin().await?;
    Ok(inertia::render("Dashboard/Admin", dashboard))
}
