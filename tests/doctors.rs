use app::http::handlers::doctors;
use app::models::{Doctor, Municipality, RepresentativeProfile, Specialty, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn staff_can_add_doctors_with_traits(app: Application) -> laravel::Result<()> {
    let supervisor = User::factory().supervisor().create().await?;
    let specialty = Specialty::factory().create().await?;
    let municipality = Municipality::factory().create().await?;

    app.post("/doctors")
        .acting_as(&supervisor)
        .form([
            ("first_name", "Rami"),
            ("last_name", "Khoury"),
            ("email", "rami@example.com"),
            ("gender", "male"),
            ("status", "active"),
            ("specialty_id", specialty.id.to_string().as_str()),
            ("municipality_id", municipality.id.to_string().as_str()),
            ("clinic_latitude", "33.5138000"),
            ("clinic_longitude", "36.2765000"),
            ("traits[]", "punctual"),
            ("traits[]", "friendly"),
        ])
        .await
        .assert_redirect_to(route!(doctors::index)?);

    let doctor = Doctor::first_where(Doctor::email.eq("rami@example.com"))
        .await?
        .expect("doctor created");
    assert_eq!(doctor.traits.0, vec!["punctual", "friendly"]);
    assert_eq!(doctor.created_by, Some(supervisor.id));

    Ok(())
}

#[laravel::test]
async fn clinic_coordinates_must_be_on_the_map(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.post("/doctors")
        .acting_as(&admin)
        .from("/doctors/create")
        .form([("clinic_latitude", "120"), ("clinic_longitude", "36.27")])
        .await
        .assert_redirect_back_with_errors(&["clinic_latitude"]);

    Ok(())
}

#[laravel::test]
async fn doctors_list_representatives_from_their_city(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let doctor = Doctor::factory().create().await?;
    let neighbour =
        create!(Municipality::factory() { city_id: Municipality::find_or_fail(doctor.municipality_id).await?.city_id })
            .await?;
    let local = RepresentativeProfile::factory().create().await?;
    local.user.working_areas().attach(&neighbour).await?;
    let far_away = RepresentativeProfile::factory().create().await?;
    far_away
        .user
        .working_areas()
        .attach(&Municipality::factory().create().await?)
        .await?;

    app.get(route!(doctors::medical_representatives::index, &doctor)?)
        .acting_as(&admin)
        .await
        .assert_ok()
        .assert_json_count(1)
        .assert_json_path("0.id", local.user_id);

    Ok(())
}
