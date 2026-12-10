use app::http::handlers::medical_representatives;
use app::models::{Municipality, RepresentativeProfile, User};
use laravel::model::create;
use laravel::testing::prelude::*;

fn representative_form(email: &str) -> Vec<(&str, &str)> {
    vec![
        ("first_name", "Sara"),
        ("last_name", "Ali"),
        ("email", email),
        ("password", "Secret123"),
        ("status", "active"),
        ("gender", "female"),
        ("qualification", "Pharmacist"),
        ("work_experience", "Five years in sales."),
        ("joined_on", "2025-01-15"),
    ]
}

#[laravel::test]
async fn supervisors_add_representatives_to_their_own_team(app: Application) -> laravel::Result<()> {
    let supervisor = User::factory().supervisor().create().await?;
    let municipality = Municipality::factory().create().await?;
    let municipality_id = municipality.id.to_string();
    let mut form = representative_form("sara@example.com");
    form.push(("municipality_ids[]", &municipality_id));

    app.post("/medical-representatives")
        .acting_as(&supervisor)
        .form(form)
        .await
        .assert_redirect_to(route!(medical_representatives::index)?);

    let representative = User::query()
        .filter(User::email.eq("sara@example.com"))
        .with((User::representative_profile, User::working_areas))
        .first_or_fail()
        .await?;
    assert!(representative.is_medical_representative());
    assert_eq!(
        representative
            .representative_profile
            .as_ref()
            .and_then(|profile| profile.supervisor_id),
        Some(supervisor.id)
    );
    assert_eq!(representative.working_areas.len(), 1);

    Ok(())
}

#[laravel::test]
async fn representatives_need_a_working_area(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.post("/medical-representatives")
        .acting_as(&admin)
        .from("/medical-representatives/create")
        .form(representative_form("sara@example.com"))
        .await
        .assert_redirect_back_with_errors(&["municipality_ids"]);

    Ok(())
}

#[laravel::test]
async fn supervisors_only_see_their_own_team(app: Application) -> laravel::Result<()> {
    let supervisor = User::factory().supervisor().create().await?;
    let teammate = create!(RepresentativeProfile::factory() { supervisor_id: supervisor.id }).await?;
    let stranger = RepresentativeProfile::factory().create().await?;

    app.get("/medical-representatives")
        .acting_as(&supervisor)
        .await
        .assert_inertia()
        .has_count("representatives.data", 1)
        .equals("representatives.data.0.id", teammate.user_id);

    app.get(route!(medical_representatives::show, stranger.user_id)?)
        .acting_as(&supervisor)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn admins_can_move_a_representative_to_another_supervisor(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let supervisor = User::factory().supervisor().create().await?;
    let profile = RepresentativeProfile::factory().create().await?;
    let representative = &profile.user;
    let municipality = Municipality::factory().create().await?;
    let municipality_id = municipality.id.to_string();
    let supervisor_id = supervisor.id.to_string();

    let mut form = representative_form(&representative.email);
    form.push(("municipality_ids[]", &municipality_id));
    form.push(("supervisor_id", &supervisor_id));

    app.put(route!(medical_representatives::update, representative.id)?)
        .acting_as(&admin)
        .form(form)
        .await
        .assert_redirect_to(route!(medical_representatives::index)?);

    let profile = RepresentativeProfile::find_or_fail(profile.id).await?;
    assert_eq!(profile.supervisor_id, Some(supervisor.id));
    assert_eq!(representative.working_areas().get().await?.len(), 1);

    Ok(())
}
