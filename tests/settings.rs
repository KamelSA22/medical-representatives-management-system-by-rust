use app::http::handlers::settings;
use app::models::{Setting, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn admins_rename_the_platform(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.put(route!(settings::update)?)
        .acting_as(&admin)
        .form([("platform_name", "Pharma Field"), ("timezone", "Asia/Damascus")])
        .await
        .assert_redirect_to(route!(settings::edit)?);

    let settings = Setting::current().await?;
    assert_eq!(settings.platform_name, "Pharma Field");
    assert_eq!(settings.timezone, "Asia/Damascus");

    Ok(())
}

#[laravel::test]
async fn supervisors_cannot_change_settings(app: Application) -> laravel::Result<()> {
    let supervisor = User::factory().supervisor().create().await?;

    app.get(route!(settings::edit)?)
        .acting_as(&supervisor)
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn anyone_can_switch_the_language(app: Application) {
    app.put("/locale")
        .form([("locale", "ar")])
        .await
        .assert_redirect()
        .assert_session_has("locale", "ar");
}
