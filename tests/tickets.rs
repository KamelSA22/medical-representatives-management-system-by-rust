use app::events::{TicketOpened, TicketReplied};
use app::http::handlers::{api, tickets};
use app::models::{RepresentativeProfile, Ticket, TicketStatus, User};
use laravel::broadcast;
use laravel::model::create;
use laravel::testing::prelude::*;

async fn token_for(app: &Application, representative: &User) -> String {
    let response = app
        .post("/api/medical-representative/login")
        .json(json!({ "email": representative.email, "password": "password" }))
        .await;

    response.assert_ok().json()["token"].as_str().expect("token").to_owned()
}

#[laravel::test]
async fn representatives_open_tickets_for_their_supervisor(app: Application) -> laravel::Result<()> {
    let broadcasts = broadcast::fake();
    let supervisor = User::factory().supervisor().create().await?;
    let profile = create!(RepresentativeProfile::factory() { supervisor_id: supervisor.id }).await?;
    let representative = User::find_or_fail(profile.user_id).await?;
    let token = token_for(&app, &representative).await;

    app.post("/api/medical-representative/tickets")
        .token(&token)
        .json(json!({ "title": "Out of samples", "description": "I need more Panadol." }))
        .await
        .assert_created()
        .assert_json_path("supervisor_id", supervisor.id);

    broadcasts.assert_broadcasted::<TicketOpened>();

    Ok(())
}

#[laravel::test]
async fn representatives_without_a_supervisor_cannot_open_tickets(app: Application) -> laravel::Result<()> {
    let profile = RepresentativeProfile::factory().create().await?;
    let representative = User::find_or_fail(profile.user_id).await?;
    let token = token_for(&app, &representative).await;

    app.post("/api/medical-representative/tickets")
        .token(&token)
        .json(json!({ "title": "Help", "description": "Anyone there?" }))
        .await
        .assert_unprocessable()
        .assert_invalid(&["title"]);

    Ok(())
}

#[laravel::test]
async fn supervisors_reply_and_the_representative_is_notified(app: Application) -> laravel::Result<()> {
    let broadcasts = broadcast::fake();
    let ticket = Ticket::factory().create().await?;
    let supervisor = User::find_or_fail(ticket.supervisor_id.expect("supervisor")).await?;

    app.post(route!(tickets::messages::store, &ticket)?)
        .acting_as(&supervisor)
        .form([("body", "Sending more tomorrow.")])
        .await
        .assert_redirect_to(route!(tickets::show, &ticket)?);

    let channel = format!("private-users.{}", ticket.representative_id);
    broadcasts.assert_broadcasted_where::<TicketReplied>(|event| event.channels.contains(&channel));

    Ok(())
}

#[laravel::test]
async fn closed_tickets_take_no_replies(app: Application) -> laravel::Result<()> {
    let ticket = create!(Ticket::factory() { status: TicketStatus::Closed }).await?;
    let representative = User::find_or_fail(ticket.representative_id).await?;
    let token = token_for(&app, &representative).await;

    app.post(route!(api::tickets::messages::store, &ticket)?)
        .token(&token)
        .json(json!({ "body": "Still there?" }))
        .await
        .assert_forbidden();

    Ok(())
}

#[laravel::test]
async fn supervisors_only_see_their_own_tickets(app: Application) -> laravel::Result<()> {
    let supervisor = User::factory().supervisor().create().await?;
    let theirs = Ticket::factory().create().await?;

    app.get(route!(tickets::show, &theirs)?)
        .acting_as(&supervisor)
        .await
        .assert_not_found();

    Ok(())
}

#[laravel::test]
async fn supervisors_can_close_tickets(app: Application) -> laravel::Result<()> {
    let ticket = Ticket::factory().create().await?;
    let supervisor = User::find_or_fail(ticket.supervisor_id.expect("supervisor")).await?;

    app.put(route!(tickets::update, &ticket)?)
        .acting_as(&supervisor)
        .form([("status", "closed")])
        .await
        .assert_redirect_to(route!(tickets::show, &ticket)?);

    assert_eq!(Ticket::find_or_fail(ticket.id).await?.status, TicketStatus::Closed);

    Ok(())
}
