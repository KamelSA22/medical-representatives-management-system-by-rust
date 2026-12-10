use crate::http::requests::settings::UpdateSettingsRequest;
use crate::models::Setting;
use crate::support::pictures;

pub async fn current() -> laravel::Result<Setting> {
    Setting::current().await
}

pub async fn update(request: &UpdateSettingsRequest) -> laravel::Result<()> {
    let mut settings = Setting::current().await?;
    let logo = pictures::replace(&settings.logo, request.logo.as_ref(), "settings").await?;

    settings.update().fill(request).logo(logo).await?;

    Ok(())
}
