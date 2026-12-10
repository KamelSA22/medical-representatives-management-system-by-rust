use laravel::hash::Password;
use laravel::http::UploadedFile;
use serde::Serialize;

use crate::models::{PerformanceRating, User, UserPolicy};
use crate::support::{Gender, Status};

#[laravel::query]
#[derive(Serialize)]
pub struct SupervisorFilters {
    #[validate(max_length(100))]
    pub name: Option<String>,
    #[validate(max_length(255))]
    pub email: Option<String>,
    pub performance_rating: Option<PerformanceRating>,
    pub status: Option<Status>,
}

#[laravel::input(fills = User)]
#[validate(authenticated)]
pub struct StoreSupervisorRequest {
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
    pub performance_rating: PerformanceRating,
}

#[laravel::input(fills = User)]
#[validate(authorize(UserPolicy::manage_supervisor, route("user")))]
pub struct UpdateSupervisorRequest {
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
    pub performance_rating: PerformanceRating,
}
