use laravel::db::{Condition, Json};
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;
use laravel::time::civil::Date;

use crate::models::{Comment, Municipality, Specialty, Visit};
use crate::support::{Gender, Status};

#[model]
pub struct Doctor {
    pub id: u64,
    pub first_name: String,
    pub last_name: String,
    pub email: String,
    #[default]
    pub gender: Gender,
    #[default]
    pub status: Status,
    pub specialty_id: u64,
    pub municipality_id: u64,
    pub clinic_latitude: Decimal,
    pub clinic_longitude: Decimal,
    pub address: Option<String>,
    pub bio: Option<String>,
    #[default]
    pub traits: Json<Vec<String>>,
    pub born_on: Option<Date>,
    pub profile_pic: Option<String>,
    pub created_by: Option<u64>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub specialty: BelongsTo<Specialty>,
    #[belongs_to]
    pub municipality: BelongsTo<Municipality>,
    #[has_many]
    pub visits: HasMany<Visit>,
    #[has_many]
    pub comments: HasMany<Comment>,
}

impl Doctor {
    /// Matches every word of `search` against the first or last name.
    pub fn named(search: &str) -> Option<Condition> {
        search
            .split_whitespace()
            .map(|word| Doctor::first_name.contains(word) | Doctor::last_name.contains(word))
            .reduce(|all, word| all & word)
    }
}

#[factory(Doctor)]
pub struct DoctorFactory;

impl DoctorFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Doctor> {
        create!(Doctor {
            first_name: fake.first_name(),
            last_name: fake.last_name(),
            email: fake.unique().email(),
            specialty: Specialty::factory(),
            municipality: Municipality::factory(),
            clinic_latitude: fake.decimal(33..=34, 7),
            clinic_longitude: fake.decimal(36..=37, 7),
        })
    }
}
