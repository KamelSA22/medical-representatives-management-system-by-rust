use laravel::http::UploadedFile;
use laravel::numeric::Decimal;
use laravel::time::civil::Date;
use serde::Serialize;

use crate::models::{Doctor, Municipality, Specialty};
use crate::support::{Gender, Status};

#[laravel::query]
#[derive(Serialize)]
pub struct DoctorFilters {
    #[validate(max_length(100))]
    pub name: Option<String>,
    #[validate(max_length(255))]
    pub email: Option<String>,
    pub specialty_id: Option<u64>,
    pub city_id: Option<u64>,
    pub municipality_id: Option<u64>,
    pub status: Option<Status>,
}

#[laravel::input(fills = Doctor)]
#[validate(authenticated)]
pub struct StoreDoctorRequest {
    #[validate(required, max_length(100))]
    pub first_name: String,
    #[validate(required, max_length(100))]
    pub last_name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(Doctor::email))]
    pub email: String,
    pub gender: Gender,
    pub status: Status,
    #[validate(required, exists(Specialty::id))]
    pub specialty_id: u64,
    #[validate(required, exists(Municipality::id))]
    pub municipality_id: u64,
    #[validate(required, between(-90.0, 90.0))]
    pub clinic_latitude: Decimal,
    #[validate(required, between(-180.0, 180.0))]
    pub clinic_longitude: Decimal,
    #[validate(max_length(255))]
    pub address: Option<String>,
    #[validate(max_length(2000))]
    pub bio: Option<String>,
    #[validate(before_today)]
    pub born_on: Option<Date>,
    #[fill(skip)]
    #[serde(default)]
    #[validate(max_items(20), distinct, each(required, max_length(50)))]
    pub traits: Vec<String>,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub profile_pic: Option<UploadedFile>,
}

#[laravel::input(fills = Doctor)]
#[validate(authenticated)]
pub struct UpdateDoctorRequest {
    #[validate(required, max_length(100))]
    pub first_name: String,
    #[validate(required, max_length(100))]
    pub last_name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(Doctor::email, ignore = route("doctor")))]
    pub email: String,
    pub gender: Gender,
    pub status: Status,
    #[validate(required, exists(Specialty::id))]
    pub specialty_id: u64,
    #[validate(required, exists(Municipality::id))]
    pub municipality_id: u64,
    #[validate(required, between(-90.0, 90.0))]
    pub clinic_latitude: Decimal,
    #[validate(required, between(-180.0, 180.0))]
    pub clinic_longitude: Decimal,
    #[validate(max_length(255))]
    pub address: Option<String>,
    #[validate(max_length(2000))]
    pub bio: Option<String>,
    #[validate(before_today)]
    pub born_on: Option<Date>,
    #[fill(skip)]
    #[serde(default)]
    #[validate(max_items(20), distinct, each(required, max_length(50)))]
    pub traits: Vec<String>,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub profile_pic: Option<UploadedFile>,
}
