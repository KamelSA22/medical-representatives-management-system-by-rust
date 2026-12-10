use laravel::db::Condition;
use laravel::model::Column;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::time::civil::Date;
use serde::Serialize;

use crate::http::requests::insights::ReportFilters;
use crate::models::{Doctor, Role, Specialty, User, Visit, VisitStatus};
use crate::support::Status;

#[derive(Serialize)]
pub struct Report {
    pub active_representatives: u64,
    pub inactive_representatives: u64,
    pub supervisors: u64,
    /// Every specialty with the number of its doctors in `doctors_count`.
    pub specialties: Vec<Specialty>,
    pub visits: VisitsByStatus,
}

#[derive(Serialize)]
pub struct VisitsByStatus {
    pub scheduled: u64,
    pub completed: u64,
    pub not_done: u64,
    pub cancelled: u64,
}

pub async fn build(filters: &ReportFilters) -> laravel::Result<Report> {
    let representatives = User::query()
        .filter(User::role.eq(Role::MedicalRepresentative))
        .filter(created_between(User::created_at, filters)?);
    let active_representatives = representatives
        .clone()
        .filter(User::status.eq(Status::Active))
        .count()
        .await?;
    let inactive_representatives = representatives
        .filter(User::status.eq(Status::Inactive))
        .count()
        .await?;

    let supervisors = User::query()
        .filter(User::role.eq(Role::Supervisor))
        .filter(created_between(User::created_at, filters)?)
        .count()
        .await?;

    let doctors_created = created_between(Doctor::created_at, filters)?;
    let specialties = Specialty::query()
        .with_count(Specialty::doctors.query(move |doctors| doctors.filter(doctors_created.clone())))
        .order_by(Specialty::name_en.asc())
        .get()
        .await?;

    let visits = Visit::query()
        .filter(filters.date_from.map(|date| Visit::visit_date.ge(date)))
        .filter(filters.date_to.map(|date| Visit::visit_date.le(date)));
    let count = async |status| visits.clone().filter(Visit::status.eq(status)).count().await;

    Ok(Report {
        active_representatives,
        inactive_representatives,
        supervisors,
        specialties,
        visits: VisitsByStatus {
            scheduled: count(VisitStatus::Scheduled).await?,
            completed: count(VisitStatus::Completed).await?,
            not_done: count(VisitStatus::NotDone).await?,
            cancelled: count(VisitStatus::Cancelled).await?,
        },
    })
}

/// Limits `column` to records created within the filtered dates, both days included.
fn created_between<M>(column: Column<M, Timestamp>, filters: &ReportFilters) -> laravel::Result<Option<Condition>> {
    let from = filters.date_from.map(start_of).transpose()?;
    let until = filters.date_to.map(|date| start_of(date.tomorrow()?)).transpose()?;

    Ok(match (from, until) {
        (Some(from), Some(until)) => Some(column.ge(from) & column.lt(until)),
        (Some(from), None) => Some(column.ge(from)),
        (None, Some(until)) => Some(column.lt(until)),
        (None, None) => None,
    })
}

fn start_of(date: Date) -> laravel::Result<Timestamp> {
    Ok(date.in_tz("UTC")?.timestamp())
}
