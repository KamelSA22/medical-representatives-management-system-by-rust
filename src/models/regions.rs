use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::Doctor;

#[model]
pub struct City {
    pub id: u64,
    pub name_en: String,
    pub name_ar: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub municipalities: HasMany<Municipality>,
}

#[model]
pub struct Municipality {
    pub id: u64,
    pub city_id: u64,
    pub name_en: String,
    pub name_ar: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub city: BelongsTo<City>,
    #[has_many]
    pub doctors: HasMany<Doctor>,
}

#[factory(City)]
pub struct CityFactory;

impl CityFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<City> {
        create!(City {
            name_en: fake.unique().word(),
            name_ar: fake.unique().alphanumeric(12),
        })
    }
}

#[factory(Municipality)]
pub struct MunicipalityFactory;

impl MunicipalityFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Municipality> {
        create!(Municipality {
            city: City::factory(),
            name_en: fake.unique().word(),
            name_ar: fake.unique().alphanumeric(12),
        })
    }
}
