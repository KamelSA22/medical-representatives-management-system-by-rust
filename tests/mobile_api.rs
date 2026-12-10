use app::http::handlers::api::visits;
use app::models::{Doctor, Sample, User, Visit, VisitStatus};
use laravel::model::create;
use laravel::testing::prelude::*;

async fn log_in(app: &Application, representative: &User) -> String {
    let response = app
        .post("/api/medical-representative/login")
        .json(json!({ "email": representative.email, "password": "password" }))
        .await;

    response.assert_ok().json()["token"].as_str().expect("token").to_owned()
}

#[laravel::test]
async fn only_medical_representatives_get_a_token(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.post("/api/medical-representative/login")
        .json(json!({ "email": admin.email, "password": "password" }))
        .await
        .assert_unprocessable();

    Ok(())
}

#[laravel::test]
async fn representatives_see_todays_visits(app: Application) -> laravel::Result<()> {
    let representative = User::factory().medical_representative().create().await?;
    let today =
        create!(Visit::factory() { representative_id: representative.id, visit_date: laravel::time::today() }).await?;
    create!(Visit::factory() { representative_id: representative.id }).await?;
    let token = log_in(&app, &representative).await;

    app.get("/api/medical-representative/visits")
        .token(&token)
        .await
        .assert_ok()
        .assert_json_count(1)
        .assert_json_path("0.id", today.id);

    Ok(())
}

#[laravel::test]
async fn completing_a_visit_records_delivered_samples(app: Application) -> laravel::Result<()> {
    let representative = User::factory().medical_representative().create().await?;
    let visit = create!(Visit::factory() { representative_id: representative.id }).await?;
    let sample = Sample::factory().create().await?;
    visit.samples().attach(&sample).await?;
    let token = log_in(&app, &representative).await;

    app.put(route!(visits::update, &visit)?)
        .token(&token)
        .json(json!({ "status": "completed", "delivered_sample_ids": [sample.id] }))
        .await
        .assert_ok()
        .assert_json_path("status", "completed");

    let visit = Visit::query().with(Visit::samples).find_or_fail(visit.id).await?;
    assert_eq!(visit.status, VisitStatus::Completed);
    assert!(visit.samples[0].join.delivered);

    Ok(())
}

#[laravel::test]
async fn cancelling_a_visit_needs_notes(app: Application) -> laravel::Result<()> {
    let representative = User::factory().medical_representative().create().await?;
    let visit = create!(Visit::factory() { representative_id: representative.id }).await?;
    let token = log_in(&app, &representative).await;

    app.put(route!(visits::update, &visit)?)
        .token(&token)
        .json(json!({ "status": "cancelled" }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["notes"]);

    Ok(())
}

#[laravel::test]
async fn representatives_cannot_report_other_visits(app: Application) -> laravel::Result<()> {
    let representative = User::factory().medical_representative().create().await?;
    let someone_elses = Visit::factory().create().await?;
    let token = log_in(&app, &representative).await;

    app.put(route!(visits::update, &someone_elses)?)
        .token(&token)
        .json(json!({ "status": "completed" }))
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn representatives_can_comment_on_doctors(app: Application) -> laravel::Result<()> {
    let representative = User::factory().medical_representative().create().await?;
    let doctor = Doctor::factory().create().await?;
    let token = log_in(&app, &representative).await;

    app.post("/api/medical-representative/comments")
        .token(&token)
        .json(json!({ "doctor_id": doctor.id, "body": "Prefers morning visits." }))
        .await
        .assert_created();

    app.assert_database_has(
        "comments",
        json!({ "doctor_id": doctor.id, "representative_id": representative.id }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn requests_without_a_token_are_rejected(app: Application) {
    app.get("/api/medical-representative/visits")
        .header("accept", "application/json")
        .await
        .assert_unauthorized();
}
