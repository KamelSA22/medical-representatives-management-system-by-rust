use app::http::handlers::{visit_cancellations, visits};
use app::models::{Doctor, RepresentativeProfile, Sample, User, Visit, VisitStatus};
use laravel::model::create;
use laravel::testing::prelude::*;

async fn representative_near(doctor: &Doctor, supervisor: &User) -> laravel::Result<User> {
    let profile = create!(RepresentativeProfile::factory() { supervisor_id: supervisor.id }).await?;
    let representative = User::find_or_fail(profile.user_id).await?;
    representative.working_areas().attach(doctor.municipality_id).await?;

    Ok(representative)
}

#[laravel::test]
async fn supervisors_schedule_visits_with_samples(app: Application) -> laravel::Result<()> {
    let supervisor = User::factory().supervisor().create().await?;
    let doctor = Doctor::factory().create().await?;
    let representative = representative_near(&doctor, &supervisor).await?;
    let sample = Sample::factory().create().await?;
    let tomorrow = laravel::time::today().tomorrow()?.to_string();

    app.post("/visits")
        .acting_as(&supervisor)
        .form([
            ("doctor_id", doctor.id.to_string().as_str()),
            ("representative_id", representative.id.to_string().as_str()),
            ("visit_date", tomorrow.as_str()),
            ("expected_time", "10:30"),
            ("sample_ids[]", sample.id.to_string().as_str()),
        ])
        .await
        .assert_redirect_to(route!(visits::index)?);

    let visit = Visit::query()
        .filter(Visit::doctor_id.eq(doctor.id))
        .with(Visit::samples)
        .first_or_fail()
        .await?;
    assert_eq!(visit.status, VisitStatus::Scheduled);
    assert_eq!(visit.representative_id, representative.id);
    assert_eq!(visit.samples.len(), 1);
    assert!(!visit.samples[0].join.delivered);

    Ok(())
}

#[laravel::test]
async fn visits_need_a_representative_from_the_doctors_city(app: Application) -> laravel::Result<()> {
    let supervisor = User::factory().supervisor().create().await?;
    let doctor = Doctor::factory().create().await?;
    let far_away = create!(RepresentativeProfile::factory() { supervisor_id: supervisor.id }).await?;
    let tomorrow = laravel::time::today().tomorrow()?.to_string();

    app.post("/visits")
        .acting_as(&supervisor)
        .from("/visits/create")
        .form([
            ("doctor_id", doctor.id.to_string().as_str()),
            ("representative_id", far_away.user_id.to_string().as_str()),
            ("visit_date", tomorrow.as_str()),
            ("expected_time", "10:30"),
        ])
        .await
        .assert_redirect_back_with_errors(&["representative_id"]);

    Ok(())
}

#[laravel::test]
async fn supervisors_only_see_their_teams_visits(app: Application) -> laravel::Result<()> {
    let supervisor = User::factory().supervisor().create().await?;
    let teammate = create!(RepresentativeProfile::factory() { supervisor_id: supervisor.id }).await?;
    let ours = create!(Visit::factory() { representative_id: teammate.user_id }).await?;
    let theirs = Visit::factory().create().await?;

    app.get("/visits")
        .acting_as(&supervisor)
        .await
        .assert_inertia()
        .has_count("visits.data", 1)
        .equals("visits.data.0.id", ours.id);

    app.get(route!(visits::show, &theirs)?)
        .acting_as(&supervisor)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn scheduled_visits_can_be_cancelled(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let visit = Visit::factory().create().await?;

    app.post(route!(visit_cancellations::store, &visit)?)
        .acting_as(&admin)
        .await
        .assert_redirect_to(route!(visits::show, &visit)?);

    assert_eq!(Visit::find_or_fail(visit.id).await?.status, VisitStatus::Cancelled);

    Ok(())
}

#[laravel::test]
async fn finished_visits_cannot_be_cancelled(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let visit = create!(Visit::factory() { status: VisitStatus::Completed }).await?;

    app.post(route!(visit_cancellations::store, &visit)?)
        .acting_as(&admin)
        .await
        .assert_forbidden();

    Ok(())
}
