use laravel::db;
use laravel::model::{IntoEager, create, joined, update};
use laravel::pagination::Paginator;
use laravel::prelude::*;
use laravel::time;
use laravel::validation::invalid;

use crate::http::requests::visits::{ReportVisitRequest, StoreVisitRequest, VisitFilters};
use crate::models::{Doctor, Municipality, SampleVisit, User, Visit, VisitStatus};

/// Lists the visits `viewer` may see: every one for admins, their team's for supervisors.
pub async fn all(
    viewer: &User,
    filters: &VisitFilters,
    relations: impl IntoEager<Visit>,
) -> laravel::Result<Paginator<Visit>> {
    let doctor_named = filters.doctor_name.as_deref().and_then(Doctor::named);
    let representative_named = filters.representative_name.as_deref().and_then(User::named);

    let visits = Visit::query()
        .filter(Visit::visible_to(viewer))
        .filter(doctor_named.map(|named| Visit::doctor.exists_where(named)))
        .filter(representative_named.map(|named| Visit::representative.exists_where(named)))
        .filter(filters.representative_id.map(|id| Visit::representative_id.eq(id)))
        .filter(filters.status.map(|status| Visit::status.eq(status)))
        .filter(filters.date_from.map(|date| Visit::visit_date.ge(date)))
        .filter(filters.date_to.map(|date| Visit::visit_date.le(date)))
        .with(relations)
        .order_by(Visit::visit_date.desc())
        .order_by(Visit::id.desc())
        .paginate(15)
        .await?;

    Ok(visits)
}

pub async fn find(id: u64, relations: impl IntoEager<Visit>) -> laravel::Result<Visit> {
    Visit::query().with(relations).find_or_fail(id).await
}

/// Today's visits of one medical representative, earliest first.
pub async fn today_for(representative: &User, relations: impl IntoEager<Visit>) -> laravel::Result<Vec<Visit>> {
    representative
        .visits()
        .filter(Visit::visit_date.eq(time::today()))
        .with(relations)
        .order_by(Visit::expected_time.asc())
        .get()
        .await
}

pub async fn store(creator: &User, request: &StoreVisitRequest) -> laravel::Result<Visit> {
    if !works_in_doctors_city(creator, request.representative_id, request.doctor_id).await? {
        invalid!(representative_id => "Choose one of your representatives who works in the doctor's city.");
    }

    db::transaction(async |_| {
        let visit = create!(Visit {
            created_by: creator.id,
            ..request
        })
        .await?;

        visit.samples().attach(&request.sample_ids).await?;

        Ok(visit)
    })
    .await
}

pub async fn cancel(visit: &mut Visit) -> laravel::Result<()> {
    update!(visit {
        status: VisitStatus::Cancelled
    })
    .await
}

/// Records the outcome a representative reports, marking the samples they delivered.
pub async fn report(visit: &mut Visit, request: &ReportVisitRequest) -> laravel::Result<()> {
    db::transaction(async |_| {
        update!(visit {
            status: request.status,
            representative_notes: request.notes.clone(),
        })
        .await?;

        if request.status == VisitStatus::Completed {
            for sample_id in &request.delivered_sample_ids {
                visit
                    .samples()
                    .update_join_row(*sample_id, joined!(SampleVisit { delivered: true }))
                    .await?;
            }
        }

        Ok(())
    })
    .await
}

async fn works_in_doctors_city(viewer: &User, representative_id: u64, doctor_id: u64) -> laravel::Result<bool> {
    let doctor = Doctor::find_or_fail(doctor_id).await?;
    let city_id = Municipality::find_or_fail(doctor.municipality_id).await?.city_id;

    User::query()
        .filter(User::id.eq(representative_id))
        .filter(User::representatives_visible_to(viewer))
        .filter(User::working_areas.exists_where(Municipality::city_id.eq(city_id)))
        .exists()
        .await
}
