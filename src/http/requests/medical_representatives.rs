use laravel::hash::Password;
use laravel::http::UploadedFile;
use laravel::time::civil::Date;
use serde::Serialize;

use crate::models::{Municipality, Role, User, UserPolicy};
use crate::support::{Gender, Status};

#[laravel::query]
#[derive(Serialize)]
pub struct MedicalRepresentativeFilters {
    #[validate(max_length(100))]
    pub name: Option<String>,
    #[validate(max_length(255))]
    pub email: Option<String>,
    pub status: Option<Status>,
}

#[laravel::input(fills = User)]
#[validate(authenticated)]
pub struct StoreMedicalRepresentativeRequest {
    #[validate(required, max_length(100))]
    pub first_name: String,
    #[validate(required, max_length(100))]
    pub last_name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email))]
    pub email: String,
    #[validate(required, password)]
    pub password: Password,
    pub status: Status,
    pub gender: Gender,
    #[validate(max_length(40))]
    pub mobile_phone: Option<String>,
    #[validate(max_length(255))]
    pub address: Option<String>,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub profile_pic: Option<UploadedFile>,
    #[fill(skip)]
    #[validate(required, max_length(255))]
    pub qualification: String,
    #[fill(skip)]
    #[validate(required, max_length(2000))]
    pub work_experience: String,
    #[fill(skip)]
    #[validate(required, today_or_before)]
    pub joined_on: Date,
    #[fill(skip)]
    #[validate(exists(User::id, filter = User::role.eq(Role::Supervisor)))]
    pub supervisor_id: Option<u64>,
    #[fill(skip)]
    #[validate(bail, min_items(1), max_items(50), each(exists(Municipality::id)))]
    pub municipality_ids: Vec<u64>,
}

#[laravel::input(fills = User)]
#[validate(authorize(UserPolicy::manage_medical_representative, route("user")))]
pub struct UpdateMedicalRepresentativeRequest {
    #[validate(required, max_length(100))]
    pub first_name: String,
    #[validate(required, max_length(100))]
    pub last_name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255), unique(User::email, ignore = route("user")))]
    pub email: String,
    #[fill(skip)]
    #[validate(password)]
    pub password: Option<Password>,
    pub status: Status,
    pub gender: Gender,
    #[validate(max_length(40))]
    pub mobile_phone: Option<String>,
    #[validate(max_length(255))]
    pub address: Option<String>,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub profile_pic: Option<UploadedFile>,
    #[fill(skip)]
    #[validate(required, max_length(255))]
    pub qualification: String,
    #[fill(skip)]
    #[validate(required, max_length(2000))]
    pub work_experience: String,
    #[fill(skip)]
    #[validate(required, today_or_before)]
    pub joined_on: Date,
    #[fill(skip)]
    #[validate(exists(User::id, filter = User::role.eq(Role::Supervisor)))]
    pub supervisor_id: Option<u64>,
    #[fill(skip)]
    #[validate(bail, min_items(1), max_items(50), each(exists(Municipality::id)))]
    pub municipality_ids: Vec<u64>,
}
