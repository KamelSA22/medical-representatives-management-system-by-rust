use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::regions::{StoreSpecialtyRequest, UpdateSpecialtyRequest};
use crate::models::Specialty;
use crate::services::specialty_service;

pub async fn index() -> laravel::Result<Page> {
    let specialties = specialty_service::all().await?;

    Ok(inertia::render("Specialties/Index", props! { specialties }))
}

pub async fn store(Valid(request): Valid<StoreSpecialtyRequest>) -> laravel::Result<Redirect> {
    specialty_service::store(request).await?;

    inertia::flash("success", "Specialty created.")?;
    Ok(redirect!(index))
}

pub async fn update(
    mut specialty: Specialty,
    Valid(request): Valid<UpdateSpecialtyRequest>,
) -> laravel::Result<Redirect> {
    specialty_service::update(&mut specialty, request).await?;

    inertia::flash("success", "Specialty updated.")?;
    Ok(redirect!(index))
}

pub async fn destroy(specialty: Specialty) -> laravel::Result<Redirect> {
    if !specialty_service::can_delete(&specialty).await? {
        inertia::flash("error", "This specialty still has doctors.")?;
        return Ok(redirect!(index));
    }

    specialty_service::destroy(specialty).await?;

    inertia::flash("success", "Specialty deleted.")?;
    Ok(redirect!(index))
}
