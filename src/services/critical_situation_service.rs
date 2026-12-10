use laravel::prelude::*;
use laravel::time;

use crate::models::{Doctor, Municipality, Visit, VisitStatus};

/// Doctors visited before, but with no completed visit in the last `days` days.
/// Each one's `visits_max_visit_date` is the date of their last completed visit.
pub async fn overdue(days: i32) -> laravel::Result<Vec<Doctor>> {
    let since = time::today().checked_sub(days.days())?;
    let completed = || Visit::status.eq(VisitStatus::Completed);

    Doctor::query()
        .has_where(Doctor::visits, completed())
        .doesnt_have_where(Doctor::visits, completed() & Visit::visit_date.ge(since))
        .with((Doctor::specialty, Doctor::municipality.with(Municipality::city)))
        .with_max(
            Doctor::visits.query(move |visits| visits.filter(completed())),
            Visit::visit_date,
        )
        .order_by(Doctor::id.asc())
        .get()
        .await
}

/// Doctors who have never had a completed visit.
pub async fn never_visited() -> laravel::Result<Vec<Doctor>> {
    Doctor::query()
        .doesnt_have_where(Doctor::visits, Visit::status.eq(VisitStatus::Completed))
        .with((Doctor::specialty, Doctor::municipality.with(Municipality::city)))
        .order_by(Doctor::id.asc())
        .get()
        .await
}
