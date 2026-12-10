use laravel::http::UploadedFile;

use crate::models::Setting;

#[laravel::input(fills = Setting)]
#[validate(authenticated)]
pub struct UpdateSettingsRequest {
    #[validate(required, max_length(100))]
    pub platform_name: String,
    #[validate(required, timezone)]
    pub timezone: String,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048))]
    pub logo: Option<UploadedFile>,
}
