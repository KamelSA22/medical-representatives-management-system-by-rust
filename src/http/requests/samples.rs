use laravel::http::UploadedFile;
use laravel::time::civil::Date;
use serde::Serialize;

use crate::models::Sample;

#[laravel::query]
#[derive(Serialize)]
pub struct SampleFilters {
    #[validate(max_length(255))]
    pub name: Option<String>,
    #[validate(max_length(255))]
    pub manufacturer: Option<String>,
    #[validate(max_length(255))]
    pub batch_number: Option<String>,
}

#[laravel::input(fills = Sample)]
#[validate(authenticated)]
pub struct SampleRequest {
    #[validate(required, max_length(255))]
    pub name_en: String,
    #[validate(required, max_length(255))]
    pub name_ar: String,
    #[validate(max_length(2000))]
    pub description_en: Option<String>,
    #[validate(max_length(2000))]
    pub description_ar: Option<String>,
    #[validate(required, max_length(255))]
    pub manufacturer: String,
    #[validate(required, min_value(0))]
    pub quantity: i32,
    #[validate(required)]
    pub expires_on: Date,
    #[validate(max_length(100))]
    pub batch_number: Option<String>,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub image: Option<UploadedFile>,
}
