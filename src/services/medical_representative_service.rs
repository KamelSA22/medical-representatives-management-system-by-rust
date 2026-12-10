use laravel::db::{self, Condition};
use laravel::model::{IntoEager, create};
use laravel::pagination::Paginator;
use laravel::prelude::*;
use laravel::time;
use serde::Serialize;

use crate::http::requests::medical_representatives::{
    MedicalRepresentativeFilters, StoreMedicalRepresentativeRequest, UpdateMedicalRepresentativeRequest,
};
use crate::models::{Doctor, Municipality, RepresentativeProfile, Role, User, Visit, VisitStatus};
use crate::services::user_service;
use crate::support::Status;

#[derive(Serialize)]
pub struct RepresentativeStats {
    pub completed_visits: u64,
    pub incomplete_visits: u64,
    pub success_rate: f64,
    pub visited_doctors: u64,
    /// Visits this month, last month, and the month before.
    pub monthly_visits: [u64; 3],
}

/// Lists the representatives `viewer` may see: every one for admins, their own team for supervisors.
pub async fn all(
    viewer: &User,
    filters: &MedicalRepresentativeFilters,
    relations: impl IntoEager<User>,
) -> laravel::Result<Paginator<User>> {
    let representatives = User::query()
        .filter(User::representatives_visible_to(viewer))
        .filter(filters.name.as_deref().and_then(User::named))
        .filter(filters.email.as_deref().map(|email| User::email.contains(email)))
        .filter(filters.status.map(|status| User::status.eq(status)))
        .with(relations)
        .order_by(User::id.desc())
        .paginate(15)
        .await?;

    Ok(representatives)
}

/// The active representatives who work in the doctor's city, for scheduling a visit.
pub async fn available_for(viewer: &User, doctor: &Doctor) -> laravel::Result<Vec<User>> {
    let city_id = Municipality::find_or_fail(doctor.municipality_id).await?.city_id;

    User::query()
        .filter(User::representatives_visible_to(viewer))
        .filter(User::status.eq(Status::Active))
        .filter(User::working_areas.exists_where(Municipality::city_id.eq(city_id)))
        .order_by(User::first_name.asc())
        .get()
        .await
}

pub async fn store(creator: &User, request: &StoreMedicalRepresentativeRequest) -> laravel::Result<User> {
    let supervisor_id = if creator.is_supervisor() {
        Some(creator.id)
    } else {
        request.supervisor_id
    };

    db::transaction(async |_| {
        let representative = user_service::create(
            creator,
            Role::MedicalRepresentative,
            request,
            request.profile_pic.as_ref(),
        )
        .await?;

        create!(RepresentativeProfile {
            user_id: representative.id,
            supervisor_id,
            qualification: &request.qualification,
            work_experience: &request.work_experience,
            joined_on: request.joined_on,
        })
        .await?;

        representative.working_areas().attach(&request.municipality_ids).await?;

        Ok(representative)
    })
    .await
}

/// Only admins may move a representative to another supervisor.
pub async fn update(
    editor: &User,
    representative: &mut User,
    request: &UpdateMedicalRepresentativeRequest,
) -> laravel::Result<()> {
    db::transaction(async |_| {
        user_service::update(
            representative,
            request,
            request.password.as_ref(),
            request.profile_pic.as_ref(),
        )
        .await?;

        let mut profile = representative.representative_profile().first_or_fail().await?;
        let mut update = profile
            .update()
            .qualification(&request.qualification)
            .work_experience(&request.work_experience)
            .joined_on(request.joined_on);
        if editor.is_admin() {
            update = update.supervisor_id(request.supervisor_id);
        }
        update.await?;

        representative.working_areas().sync(&request.municipality_ids).await?;

        Ok(())
    })
    .await
}

pub async fn todays_visits(representative: &User) -> laravel::Result<Vec<Visit>> {
    representative
        .visits()
        .filter(Visit::visit_date.eq(time::today()))
        .with((Visit::doctor, Visit::samples))
        .order_by(Visit::expected_time.asc())
        .get()
        .await
}

pub async fn stats(representative: &User) -> laravel::Result<RepresentativeStats> {
    let count_visits = async |condition: Condition| representative.visits().filter(condition).count().await;

    let completed_visits = count_visits(Visit::status.eq(VisitStatus::Completed)).await?;
    let incomplete_visits = count_visits(Visit::status.is_in([VisitStatus::Scheduled, VisitStatus::NotDone])).await?;
    let finished_visits = count_visits(Visit::status.ne(VisitStatus::Scheduled)).await?;
    let visited_doctors = Doctor::query()
        .filter(Doctor::visits.exists_where(Visit::representative_id.eq(representative.id)))
        .count()
        .await?;

    let this_month = time::today().first_of_month();
    let mut monthly_visits = [0; 3];
    for (months_ago, count) in monthly_visits.iter_mut().enumerate() {
        let start = this_month.checked_sub((months_ago as i32).months())?;
        let end = start.checked_add(1.month())?;
        *count = count_visits(Visit::visit_date.ge(start) & Visit::visit_date.lt(end)).await?;
    }

    Ok(RepresentativeStats {
        completed_visits,
        incomplete_visits,
        success_rate: Visit::success_rate(completed_visits, finished_visits),
        visited_doctors,
        monthly_visits,
    })
}
