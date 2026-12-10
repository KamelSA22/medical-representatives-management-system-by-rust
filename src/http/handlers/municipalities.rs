use laravel::inertia;
use laravel::prelude::*;

use crate::http::handlers::cities;
use crate::http::requests::regions::{StoreMunicipalityRequest, UpdateMunicipalityRequest};
use crate::models::Municipality;
use crate::services::municipality_service;

pub async fn store(Valid(request): Valid<StoreMunicipalityRequest>) -> laravel::Result<Redirect> {
    municipality_service::store(request).await?;

    inertia::flash("success", "Municipality created.")?;
    Ok(redirect!(cities::index))
}

pub async fn update(
    mut municipality: Municipality,
    Valid(request): Valid<UpdateMunicipalityRequest>,
) -> laravel::Result<Redirect> {
    municipality_service::update(&mut municipality, request).await?;

    inertia::flash("success", "Municipality updated.")?;
    Ok(redirect!(cities::index))
}

pub async fn destroy(municipality: Municipality) -> laravel::Result<Redirect> {
    if !municipality_service::can_delete(&municipality).await? {
        inertia::flash("error", "Move or delete the municipality's doctors first.")?;
        return Ok(redirect!(cities::index));
    }

    municipality_service::destroy(municipality).await?;

    inertia::flash("success", "Municipality deleted.")?;
    Ok(redirect!(cities::index))
}
