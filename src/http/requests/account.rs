use laravel::hash::Password;
use laravel::http::UploadedFile;

use crate::models::User;
use crate::support::Gender;

#[laravel::input(fills = User)]
#[validate(authenticated)]
pub struct UpdateAccountRequest {
    #[validate(required, max_length(100))]
    pub first_name: String,
    #[validate(required, max_length(100))]
    pub last_name: String,
    pub gender: Gender,
    #[validate(max_length(40))]
    pub mobile_phone: Option<String>,
    #[validate(max_length(255))]
    pub address: Option<String>,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub profile_pic: Option<UploadedFile>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdatePasswordRequest {
    #[validate(required, current_password)]
    pub current_password: Password,
    #[validate(required, password, confirmed)]
    pub password: Password,
}
