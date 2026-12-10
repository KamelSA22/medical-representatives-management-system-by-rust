use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::regions::{StoreCityRequest, UpdateCityRequest};
use crate::models::City;
use crate::services::city_service;

pub async fn index() -> laravel::Result<Page> {
    let cities = city_service::all().await?;

    Ok(inertia::render("Cities/Index", props! { cities }))
}

pub async fn store(Valid(request): Valid<StoreCityRequest>) -> laravel::Result<Redirect> {
    city_service::store(request).await?;

    inertia::flash("success", "City created.")?;
    Ok(redirect!(index))
}

pub async fn update(mut city: City, Valid(request): Valid<UpdateCityRequest>) -> laravel::Result<Redirect> {
    city_service::update(&mut city, request).await?;

    inertia::flash("success", "City updated.")?;
    Ok(redirect!(index))
}

pub async fn destroy(city: City) -> laravel::Result<Redirect> {
    if !city_service::can_delete(&city).await? {
        inertia::flash("error", "Delete the city's municipalities first.")?;
        return Ok(redirect!(index));
    }

    city_service::destroy(city).await?;

    inertia::flash("success", "City deleted.")?;
    Ok(redirect!(index))
}
