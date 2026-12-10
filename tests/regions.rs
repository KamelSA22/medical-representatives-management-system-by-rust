use app::http::handlers::{cities, specialties};
use app::models::{City, Doctor, Municipality, Specialty, User};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn admins_can_add_cities(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;

    app.post("/cities")
        .acting_as(&admin)
        .form([("name_en", "Damascus"), ("name_ar", "دمشق")])
        .await
        .assert_redirect();

    app.assert_database_has("cities", json!({ "name_en": "Damascus", "name_ar": "دمشق" }))
        .await;

    Ok(())
}

#[laravel::test]
async fn city_names_are_unique(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let city = City::factory().create().await?;

    app.post("/cities")
        .acting_as(&admin)
        .from("/cities")
        .form([("name_en", city.name_en.as_str()), ("name_ar", "جديد")])
        .await
        .assert_redirect_back_with_errors(&["name_en"]);

    Ok(())
}

#[laravel::test]
async fn cities_with_municipalities_are_kept(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let municipality = Municipality::factory().create().await?;

    app.delete(route!(cities::destroy, municipality.city_id)?)
        .acting_as(&admin)
        .await
        .assert_redirect();

    app.assert_database_has("cities", json!({ "id": municipality.city_id }))
        .await;

    Ok(())
}

#[laravel::test]
async fn specialties_with_doctors_are_kept(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let specialty = Specialty::factory().create().await?;
    create!(Doctor::factory() { specialty: &specialty }).await?;

    app.delete(route!(specialties::destroy, &specialty)?)
        .acting_as(&admin)
        .await
        .assert_redirect();

    app.assert_model_exists(&specialty).await;

    Ok(())
}

#[laravel::test]
async fn supervisors_cannot_change_regions(app: Application) -> laravel::Result<()> {
    let supervisor = User::factory().supervisor().create().await?;

    app.post("/cities")
        .acting_as(&supervisor)
        .form([("name_en", "Damascus"), ("name_ar", "دمشق")])
        .await
        .assert_forbidden();

    Ok(())
}
