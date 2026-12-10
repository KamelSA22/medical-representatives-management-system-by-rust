use app::events::MessageSent;
use app::http::handlers::conversations;
use app::models::{Conversation, Message, User};
use laravel::broadcast;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn starting_a_conversation_reuses_the_existing_one(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let supervisor = User::factory().supervisor().create().await?;
    let existing = Conversation::between(&supervisor, &admin).await?;

    app.post("/conversations")
        .acting_as(&admin)
        .form([("user_id", supervisor.id.to_string().as_str())])
        .await
        .assert_redirect_to(route!(conversations::show, &existing)?);

    app.assert_database_count("conversations", 1).await;

    Ok(())
}

#[laravel::test]
async fn sending_a_message_broadcasts_it_to_the_other_user(app: Application) -> laravel::Result<()> {
    let broadcasts = broadcast::fake();
    let admin = User::factory().create().await?;
    let supervisor = User::factory().supervisor().create().await?;
    let conversation = Conversation::between(&admin, &supervisor).await?;

    app.post(route!(conversations::messages::store, &conversation)?)
        .acting_as(&admin)
        .form([("body", "Hello")])
        .await
        .assert_redirect_to(route!(conversations::show, &conversation)?);

    let channel = format!("private-users.{}", supervisor.id);
    broadcasts.assert_broadcasted_where::<MessageSent>(|event| {
        event.channels.contains(&channel) && event.payload["message"]["body"] == "Hello"
    });

    Ok(())
}

#[laravel::test]
async fn opening_a_conversation_marks_its_messages_read(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let supervisor = User::factory().supervisor().create().await?;
    let conversation = Conversation::between(&admin, &supervisor).await?;
    let message = create!(conversation.messages() { sender_id: supervisor.id, body: "Hi" }).await?;

    app.get(route!(conversations::show, &conversation)?)
        .acting_as(&admin)
        .await
        .assert_inertia()
        .equals("unread.messages", 0);

    assert!(Message::find_or_fail(message.id).await?.read_at.is_some());

    Ok(())
}

#[laravel::test]
async fn outsiders_cannot_read_a_conversation(app: Application) -> laravel::Result<()> {
    let outsider = User::factory().create().await?;
    let first = User::factory().create().await?;
    let second = User::factory().supervisor().create().await?;
    let conversation = Conversation::between(&first, &second).await?;

    app.get(route!(conversations::show, &conversation)?)
        .acting_as(&outsider)
        .await
        .assert_not_found();

    app.post(route!(conversations::messages::store, &conversation)?)
        .acting_as(&outsider)
        .form([("body", "Hello")])
        .await
        .assert_not_found();

    Ok(())
}
