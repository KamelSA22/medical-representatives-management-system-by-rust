use laravel::db::Condition;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::time::civil::Date;

#[model]
pub struct Sample {
    pub id: u64,
    pub name_en: String,
    pub name_ar: String,
    pub description_en: Option<String>,
    pub description_ar: Option<String>,
    pub manufacturer: String,
    pub quantity: i32,
    pub expires_on: Date,
    pub batch_number: Option<String>,
    pub image: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Sample {
    pub fn named(search: &str) -> Condition {
        Sample::name_en.contains(search) | Sample::name_ar.contains(search)
    }
}

#[factory(Sample)]
pub struct SampleFactory;

impl SampleFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Sample> {
        create!(Sample {
            name_en: fake.word(),
            name_ar: fake.alphanumeric(10),
            manufacturer: fake.company(),
            quantity: fake.number(1..=500),
            expires_on: fake.future_date(365.days()),
        })
    }
}
