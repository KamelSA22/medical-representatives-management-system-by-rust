use laravel::time::civil::{Date, Time};
use serde::Serialize;

use crate::models::{Doctor, Role, Sample, User, Visit, VisitPolicy, VisitStatus};

#[laravel::query]
#[derive(Serialize)]
pub struct VisitFilters {
    #[validate(max_length(100))]
    pub doctor_name: Option<String>,
    #[validate(max_length(100))]
    pub representative_name: Option<String>,
    pub representative_id: Option<u64>,
    pub status: Option<VisitStatus>,
    pub date_from: Option<Date>,
    pub date_to: Option<Date>,
}

#[laravel::input(fills = Visit)]
#[validate(authenticated)]
pub struct StoreVisitRequest {
    #[validate(required, exists(Doctor::id))]
    pub doctor_id: u64,
    #[validate(required, exists(User::id, filter = User::role.eq(Role::MedicalRepresentative)))]
    pub representative_id: u64,
    #[validate(required, today_or_after)]
    pub visit_date: Date,
    #[validate(required)]
    pub expected_time: Time,
    #[validate(max_length(2000))]
    pub supervisor_notes: Option<String>,
    #[fill(skip)]
    #[serde(default)]
    #[validate(bail, max_items(50), distinct, each(exists(Sample::id)))]
    pub sample_ids: Vec<u64>,
}

/// The outcome a medical representative reports from the mobile app.
#[laravel::input]
#[validate(authorize(VisitPolicy::report, route("visit")))]
pub struct ReportVisitRequest {
    #[validate(required, one_of("completed", "not_done", "cancelled"))]
    pub status: VisitStatus,
    #[validate(required_if(status, "cancelled"), max_length(2000))]
    pub notes: Option<String>,
    #[serde(default)]
    #[validate(bail, max_items(50), each(exists(Sample::id)))]
    pub delivered_sample_ids: Vec<u64>,
}
