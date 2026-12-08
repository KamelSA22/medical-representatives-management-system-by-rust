use laravel::hash::Password;
use laravel::http::UploadedFile;

use crate::models::{Gender, Status};

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateAdminRequest {
    #[validate(required, min_length(3), max_length(100))]
    pub first_name: String,
    #[validate(required, min_length(3), max_length(100))]
    pub last_name: String,

    #[validate(mimes("jpeg", "jpg", "png"), max_kilobytes(2048))]
    pub profile_pic: Option<UploadedFile>,

    #[validate(min_length(3), max_length(40))]
    pub mobile_phone: Option<String>,

    #[validate(min_length(5), max_length(250))]
    pub address: Option<String>,

    pub gender: Option<Gender>,

    pub status: Status,

    #[validate(required, email, min_length(5), max_length(255))]
    pub email: String,

    #[validate(password(min = 8, max = 24, mixed_case, numbers))]
    pub password: Option<Password>,
}
