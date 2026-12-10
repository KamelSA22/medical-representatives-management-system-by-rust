use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::time::civil::Date;
use serde::{Deserialize, Serialize};

use crate::models::User;

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PerformanceRating {
    Poor,
    Fair,
    Good,
    VeryGood,
    Excellent,
}

#[model]
pub struct SupervisorProfile {
    pub id: u64,
    pub user_id: u64,
    pub performance_rating: PerformanceRating,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

#[model]
pub struct RepresentativeProfile {
    pub id: u64,
    pub user_id: u64,
    pub supervisor_id: Option<u64>,
    pub qualification: String,
    pub work_experience: String,
    pub joined_on: Date,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[belongs_to(foreign_key = "supervisor_id")]
    pub supervisor: BelongsTo<Option<User>>,
}

#[factory(SupervisorProfile)]
pub struct SupervisorProfileFactory;

impl SupervisorProfileFactory {
    fn definition(_: &mut Faker) -> impl IntoCreate<SupervisorProfile> {
        create!(SupervisorProfile {
            user: User::factory().supervisor(),
            performance_rating: PerformanceRating::Good,
        })
    }
}

#[factory(RepresentativeProfile)]
pub struct RepresentativeProfileFactory;

impl RepresentativeProfileFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<RepresentativeProfile> {
        create!(RepresentativeProfile {
            user: User::factory().medical_representative(),
            qualification: fake.sentence(),
            work_experience: fake.paragraph(),
            joined_on: fake.past_date(365.days()),
        })
    }
}
