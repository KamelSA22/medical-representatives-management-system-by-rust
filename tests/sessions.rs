use app::http::handlers::{dashboard, sessions};
use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn staff_can_log_in(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.post("/login")
        .form([("email", admin.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_to(route!(dashboard::show)?)
        .assert_authenticated_as(&admin);

    Ok(())
}

#[laravel::test]
async fn medical_representatives_cannot_log_in_to_the_dashboard(app: Application) -> laravel::Result<()> {
    let representative = User::factory().medical_representative().create().await?;

    app.post("/login")
        .from("/login")
        .form([("email", representative.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn inactive_users_cannot_log_in(app: Application) -> laravel::Result<()> {
    let admin = User::factory().inactive().create().await?;

    app.post("/login")
        .from("/login")
        .form([("email", admin.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn deactivated_users_lose_access_to_the_dashboard(app: Application) -> laravel::Result<()> {
    let admin = User::factory().inactive().create().await?;

    app.get("/dashboard").acting_as(&admin).await.assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn users_can_log_out(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.post("/logout")
        .acting_as(&admin)
        .await
        .assert_redirect_to(route!(sessions::create)?)
        .assert_guest();

    Ok(())
}
