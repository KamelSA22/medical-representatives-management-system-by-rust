use app::http::handlers::admins;
use app::models::{Role, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn super_admins_can_create_admins(app: Application) -> laravel::Result<()> {
    let super_admin = User::factory().super_admin().create().await?;

    app.post("/admins")
        .acting_as(&super_admin)
        .form([
            ("first_name", "Lina"),
            ("last_name", "Haddad"),
            ("email", "Lina@Example.com"),
            ("password", "Secret123"),
            ("role", "admin"),
            ("status", "active"),
            ("gender", "female"),
        ])
        .await
        .assert_redirect_to(route!(admins::index)?);

    let admin = User::first_where(User::email.eq("lina@example.com"))
        .await?
        .expect("admin created");
    assert_eq!(admin.role, Role::Admin);
    assert_eq!(admin.created_by, Some(super_admin.id));

    Ok(())
}

#[laravel::test]
async fn passwords_need_mixed_case_and_numbers(app: Application) -> laravel::Result<()> {
    let super_admin = User::factory().super_admin().create().await?;

    app.post("/admins")
        .acting_as(&super_admin)
        .from("/admins/create")
        .form([
            ("first_name", "Lina"),
            ("last_name", "Haddad"),
            ("email", "lina@example.com"),
            ("password", "password"),
            ("role", "admin"),
            ("status", "active"),
            ("gender", "female"),
        ])
        .await
        .assert_redirect_back_with_errors(&["password"]);

    Ok(())
}

#[laravel::test]
async fn regular_admins_cannot_manage_admins(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.get("/admins").acting_as(&admin).await.assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn updating_without_a_password_keeps_the_current_one(app: Application) -> laravel::Result<()> {
    let super_admin = User::factory().super_admin().create().await?;
    let admin = User::factory().create().await?;

    app.put(route!(admins::update, &admin)?)
        .acting_as(&super_admin)
        .form([
            ("first_name", "Renamed"),
            ("last_name", admin.last_name.as_str()),
            ("email", admin.email.as_str()),
            ("password", ""),
            ("role", "admin"),
            ("status", "active"),
            ("gender", "male"),
        ])
        .await
        .assert_redirect_to(route!(admins::index)?);

    app.post("/login")
        .form([("email", admin.email.as_str()), ("password", "password")])
        .await
        .assert_authenticated();

    Ok(())
}

#[laravel::test]
async fn the_admin_pages_only_reach_admins(app: Application) -> laravel::Result<()> {
    let super_admin = User::factory().super_admin().create().await?;
    let supervisor = User::factory().supervisor().create().await?;

    app.get(route!(admins::edit, &supervisor)?)
        .acting_as(&super_admin)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn super_admins_cannot_delete_themselves(app: Application) -> laravel::Result<()> {
    let super_admin = User::factory().super_admin().create().await?;

    app.delete(route!(admins::destroy, &super_admin)?)
        .acting_as(&super_admin)
        .await
        .assert_forbidden();

    app.assert_model_exists(&super_admin).await;

    Ok(())
}
