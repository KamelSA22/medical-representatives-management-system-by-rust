use laravel::db::Json;
use laravel::model::IntoEager;
use laravel::pagination::Paginator;
use laravel::prelude::*;

use crate::http::requests::doctors::{DoctorFilters, StoreDoctorRequest, UpdateDoctorRequest};
use crate::models::{Doctor, Municipality, User, Visit};
use crate::support::pictures;

/// Lists doctors, each with the date of its latest visit.
pub async fn all(filters: &DoctorFilters, relations: impl IntoEager<Doctor>) -> laravel::Result<Paginator<Doctor>> {
    let doctors = Doctor::query()
        .filter(filters.name.as_deref().and_then(Doctor::named))
        .filter(filters.email.as_deref().map(|email| Doctor::email.contains(email)))
        .filter(filters.specialty_id.map(|id| Doctor::specialty_id.eq(id)))
        .filter(
            filters
                .city_id
                .map(|id| Doctor::municipality.exists_where(Municipality::city_id.eq(id))),
        )
        .filter(filters.municipality_id.map(|id| Doctor::municipality_id.eq(id)))
        .filter(filters.status.map(|status| Doctor::status.eq(status)))
        .with(relations)
        .with_max(Doctor::visits, Visit::visit_date)
        .order_by(Doctor::id.desc())
        .paginate(15)
        .await?;

    Ok(doctors)
}

/// Every doctor, for a select box or a map.
pub async fn list(relations: impl IntoEager<Doctor>) -> laravel::Result<Vec<Doctor>> {
    Doctor::query()
        .with(relations)
        .order_by(Doctor::first_name.asc())
        .get()
        .await
}

pub async fn find(id: u64, relations: impl IntoEager<Doctor>) -> laravel::Result<Doctor> {
    Doctor::query().with(relations).find_or_fail(id).await
}

pub async fn store(creator: &User, request: &StoreDoctorRequest) -> laravel::Result<Doctor> {
    let profile_pic = pictures::store(request.profile_pic.as_ref(), "doctors").await?;

    Doctor::create()
        .fill(request)
        .traits(Json(request.traits.clone()))
        .profile_pic(profile_pic)
        .created_by(creator.id)
        .await
}

pub async fn update(doctor: &mut Doctor, request: &UpdateDoctorRequest) -> laravel::Result<()> {
    let profile_pic = pictures::replace(&doctor.profile_pic, request.profile_pic.as_ref(), "doctors").await?;

    doctor
        .update()
        .fill(request)
        .traits(Json(request.traits.clone()))
        .profile_pic(profile_pic)
        .await?;

    Ok(())
}

pub async fn destroy(doctor: Doctor) -> laravel::Result<()> {
    let profile_pic = doctor.profile_pic.clone();

    doctor.delete().await?;
    pictures::delete(profile_pic.as_deref()).await
}
