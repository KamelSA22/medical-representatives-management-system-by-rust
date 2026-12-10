use laravel::model::{create, update};
use laravel::prelude::*;

use crate::http::requests::regions::{StoreCityRequest, UpdateCityRequest};
use crate::models::{City, Municipality};

/// Every city with its municipalities, sorted by name.
pub async fn all() -> laravel::Result<Vec<City>> {
    City::query()
        .with(City::municipalities.query(|municipalities| municipalities.order_by(Municipality::name_en.asc())))
        .order_by(City::name_en.asc())
        .get()
        .await
}

pub async fn store(request: StoreCityRequest) -> laravel::Result<City> {
    create!(City { ..request }).await
}

pub async fn update(city: &mut City, request: UpdateCityRequest) -> laravel::Result<()> {
    update!(city { ..request }).await
}

/// A city can be deleted only once it has no municipalities.
pub async fn can_delete(city: &City) -> laravel::Result<bool> {
    Ok(!city.municipalities().exists().await?)
}

pub async fn destroy(city: City) -> laravel::Result<()> {
    city.delete().await
}
