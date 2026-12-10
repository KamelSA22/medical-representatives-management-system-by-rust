use app::http::handlers::{account, password};
use app::models::User;
use app::seeders;
use laravel::testing::prelude::*;

#[laravel::test]
async fn users_can_update_their_profile(app: Application) -> laravel::Result<()> {
    let supervisor = User::factory().supervisor().create().await?;

    app.put("/account")
        .acting_as(&supervisor)
        .form([("first_name", "Nour"), ("last_name", "Hamdan"), ("gender", "female")])
        .await
        .assert_redirect_to(route!(account::show)?);

    let supervisor = User::find_or_fail(supervisor.id).await?;
    assert_eq!(supervisor.full_name(), "Nour Hamdan");

    Ok(())
}

#[laravel::test]
async fn users_can_change_their_password(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.put("/password")
        .acting_as(&admin)
        .form([
            ("current_password", "password"),
            ("password", "NewSecret1"),
            ("password_confirmation", "NewSecret1"),
        ])
        .await
        .assert_redirect_to(route!(password::edit)?);

    app.post("/login")
        .form([("email", admin.email.as_str()), ("password", "NewSecret1")])
        .await
        .assert_authenticated();

    Ok(())
}

#[laravel::test]
async fn changing_the_password_needs_the_current_one(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.put("/password")
        .acting_as(&admin)
        .from("/password/edit")
        .form([
            ("current_password", "wrong"),
            ("password", "NewSecret1"),
            ("password_confirmation", "NewSecret1"),
        ])
        .await
        .assert_redirect_back_with_errors(&["current_password"]);

    Ok(())
}

#[laravel::test]
async fn the_demo_data_seeds(app: Application) {
    app.seed(seeders::database).await;

    app.assert_database_count("users", 6).await;
}
