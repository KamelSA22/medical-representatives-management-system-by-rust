use app::http::handlers::supervisors;
use app::models::{PerformanceRating, SupervisorProfile, User};
use laravel::testing::prelude::*;

#[laravel::test]
async fn admins_can_create_supervisors_with_a_rating(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.post("/supervisors")
        .acting_as(&admin)
        .form([
            ("first_name", "Omar"),
            ("last_name", "Saleh"),
            ("email", "omar@example.com"),
            ("password", "Secret123"),
            ("status", "active"),
            ("gender", "male"),
            ("performance_rating", "very_good"),
        ])
        .await
        .assert_redirect_to(route!(supervisors::index)?);

    let supervisor = User::query()
        .filter(User::email.eq("omar@example.com"))
        .with(User::supervisor_profile)
        .first_or_fail()
        .await?;
    assert!(supervisor.is_supervisor());
    assert_eq!(
        supervisor
            .supervisor_profile
            .as_ref()
            .map(|profile| profile.performance_rating),
        Some(PerformanceRating::VeryGood)
    );

    Ok(())
}

#[laravel::test]
async fn admins_can_change_a_supervisors_rating(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let profile = SupervisorProfile::factory().create().await?;
    let supervisor = &profile.user;

    app.put(route!(supervisors::update, supervisor.id)?)
        .acting_as(&admin)
        .form([
            ("first_name", supervisor.first_name.as_str()),
            ("last_name", supervisor.last_name.as_str()),
            ("email", supervisor.email.as_str()),
            ("status", "active"),
            ("gender", "male"),
            ("performance_rating", "excellent"),
        ])
        .await
        .assert_redirect_to(route!(supervisors::index)?);

    let profile = SupervisorProfile::find_or_fail(profile.id).await?;
    assert_eq!(profile.performance_rating, PerformanceRating::Excellent);

    Ok(())
}

#[laravel::test]
async fn supervisors_cannot_manage_supervisors(app: Application) -> laravel::Result<()> {
    let supervisor = User::factory().supervisor().create().await?;

    app.get("/supervisors").acting_as(&supervisor).await.assert_forbidden();

    Ok(())
}
