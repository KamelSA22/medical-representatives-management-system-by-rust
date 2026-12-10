use app::http::handlers::samples;
use app::models::{Sample, User};
use laravel::http::client::Attachment;
use laravel::storage;
use laravel::testing::prelude::*;

#[laravel::test]
async fn supervisors_can_add_samples_with_an_image(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("public")?;
    let supervisor = User::factory().supervisor().create().await?;

    app.post("/samples")
        .acting_as(&supervisor)
        .attach("image", Attachment::fake_image("box.png", 200, 200))
        .form([
            ("name_en", "Panadol"),
            ("name_ar", "بنادول"),
            ("manufacturer", "GSK"),
            ("quantity", "40"),
            ("expires_on", "2030-01-01"),
        ])
        .await
        .assert_redirect_to(route!(samples::index)?);

    let sample = Sample::first_where(Sample::name_en.eq("Panadol"))
        .await?
        .expect("sample created");
    disk.assert_exists(sample.image.as_deref().expect("image stored")).await;

    Ok(())
}

#[laravel::test]
async fn admins_do_not_manage_samples(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.get("/samples").acting_as(&admin).await.assert_forbidden();

    Ok(())
}
