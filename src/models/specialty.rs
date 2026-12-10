use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::Doctor;

#[model]
pub struct Specialty {
    pub id: u64,
    pub name_en: String,
    pub name_ar: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub doctors: HasMany<Doctor>,
}

#[factory(Specialty)]
pub struct SpecialtyFactory;

impl SpecialtyFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Specialty> {
        create!(Specialty {
            name_en: fake.unique().word(),
            name_ar: fake.unique().alphanumeric(12),
        })
    }
}
