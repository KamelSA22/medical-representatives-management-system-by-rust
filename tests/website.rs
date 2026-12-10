use app::mail::ContactMessage;
use laravel::mail;
use laravel::testing::prelude::*;

#[laravel::test]
async fn the_public_pages_render(app: Application) {
    app.get("/").await.assert_ok();
    app.get("/about").await.assert_ok();
    app.get("/contact").await.assert_ok();
}

#[laravel::test]
async fn visitors_can_send_a_contact_message(app: Application) {
    let mail = mail::fake();

    app.post("/contact")
        .from("/contact")
        .form([
            ("name", "Hala"),
            ("email", "hala@example.com"),
            ("phone", "0999000111"),
            ("message", "Do you cover Aleppo?"),
        ])
        .await
        .assert_redirect_to("/contact");

    mail.assert_queued_where::<ContactMessage>(|message| message.has_to("hello@example.com"));
}
