use laravel::auth::{Access, policy};
use laravel::db::Condition;
use laravel::model::{BelongsTo, BelongsToMany, Faker, IntoCreate, create, factory, join_row, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::time::civil::{Date, Time};
use serde::{Deserialize, Serialize};

use crate::models::{Doctor, Role, Sample, User};

#[derive(Clone, Copy, Debug, Default, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum VisitStatus {
    #[default]
    Scheduled,
    Completed,
    NotDone,
    Cancelled,
}

#[model]
pub struct Visit {
    pub id: u64,
    pub doctor_id: u64,
    pub representative_id: u64,
    pub visit_date: Date,
    pub expected_time: Time,
    #[default]
    pub status: VisitStatus,
    pub supervisor_notes: Option<String>,
    pub representative_notes: Option<String>,
    pub created_by: Option<u64>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub doctor: BelongsTo<Doctor>,
    #[belongs_to(foreign_key = "representative_id")]
    pub representative: BelongsTo<User>,
    #[belongs_to_many]
    pub samples: BelongsToMany<Sample, SampleVisit>,
}

impl Visit {
    /// Admins see every visit, supervisors their team's, and representatives their own.
    pub fn visible_to(user: &User) -> Option<Condition> {
        match user.role {
            Role::SuperAdmin | Role::Admin => None,
            Role::Supervisor => Some(Visit::representative.exists_where(User::supervised_by(user))),
            Role::MedicalRepresentative => Some(Visit::representative_id.eq(user.id)),
        }
    }

    /// The percentage of finished visits that were completed, to two decimal places.
    pub fn success_rate(completed: u64, finished: u64) -> f64 {
        if finished == 0 {
            return 0.0;
        }

        (completed as f64 * 10_000.0 / finished as f64).round() / 100.0
    }

    pub fn is_open(&self) -> bool {
        self.status == VisitStatus::Scheduled
    }
}

pub struct VisitPolicy;

#[policy]
impl VisitPolicy {
    pub async fn view(user: &User, visit: &Visit) -> laravel::Result<Access> {
        let visible = Visit::query()
            .filter(Visit::id.eq(visit.id))
            .filter(Visit::visible_to(user))
            .exists()
            .await?;

        Ok(if visible {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        })
    }

    pub async fn cancel(user: &User, visit: &Visit) -> laravel::Result<Access> {
        if !visit.is_open() {
            return Ok(Access::deny("Only scheduled visits can be cancelled."));
        }

        Self::view(user, visit).await
    }

    pub fn report(user: &User, visit: &Visit) -> Access {
        if visit.representative_id != user.id {
            return Access::deny_as_not_found();
        }

        if !visit.is_open() {
            return Access::deny("This visit has already been reported.");
        }

        Access::allow()
    }
}

#[join_row]
pub struct SampleVisit {
    #[default]
    pub delivered: bool,
}

#[factory(Visit)]
pub struct VisitFactory;

impl VisitFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Visit> {
        create!(Visit {
            doctor: Doctor::factory(),
            representative: User::factory().medical_representative(),
            visit_date: fake.future_date(30.days()),
            expected_time: Time::constant(10, 30, 0, 0),
        })
    }
}
