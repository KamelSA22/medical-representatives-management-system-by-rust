use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::doctors::{DoctorFilters, StoreDoctorRequest, UpdateDoctorRequest};
use crate::models::{Comment, Doctor, Municipality, User, Visit};
use crate::services::{city_service, doctor_service, specialty_service};

pub mod medical_representatives;

pub async fn index(Query(filters): Query<DoctorFilters>) -> laravel::Result<Page> {
    let relations = (Doctor::specialty, Doctor::municipality.with(Municipality::city));
    let doctors = doctor_service::all(&filters, relations).await?.appends(&filters);
    let specialties = specialty_service::all().await?;
    let cities = city_service::all().await?;

    Ok(inertia::render(
        "Doctors/Index",
        props! { doctors, filters, specialties, cities },
    ))
}

pub async fn create() -> laravel::Result<Page> {
    let specialties = specialty_service::all().await?;
    let cities = city_service::all().await?;

    Ok(inertia::render("Doctors/Create", props! { specialties, cities }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(request): Valid<StoreDoctorRequest>,
) -> laravel::Result<Redirect> {
    doctor_service::store(&user, &request).await?;

    inertia::flash("success", "Doctor created.")?;
    Ok(redirect!(index))
}

pub async fn show(doctor: Doctor) -> laravel::Result<Page> {
    let relations = (
        Doctor::specialty,
        Doctor::municipality.with(Municipality::city),
        Doctor::visits
            .query(|visits| visits.order_by(Visit::visit_date.desc()).limit(20))
            .with(Visit::representative),
        Doctor::comments
            .query(|comments| comments.order_by(Comment::id.desc()))
            .with(Comment::representative),
    );
    let doctor = doctor_service::find(doctor.id, relations).await?;

    Ok(inertia::render("Doctors/Show", props! { doctor }))
}

pub async fn edit(doctor: Doctor) -> laravel::Result<Page> {
    let specialties = specialty_service::all().await?;
    let cities = city_service::all().await?;

    Ok(inertia::render("Doctors/Edit", props! { doctor, specialties, cities }))
}

pub async fn update(mut doctor: Doctor, Valid(request): Valid<UpdateDoctorRequest>) -> laravel::Result<Redirect> {
    doctor_service::update(&mut doctor, &request).await?;

    inertia::flash("success", "Doctor updated.")?;
    Ok(redirect!(index))
}

pub async fn destroy(doctor: Doctor) -> laravel::Result<Redirect> {
    doctor_service::destroy(doctor).await?;

    inertia::flash("success", "Doctor deleted.")?;
    Ok(redirect!(index))
}
