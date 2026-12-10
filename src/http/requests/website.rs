#[laravel::input]
#[validate(anyone)]
pub struct ContactRequest {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(required, email, max_length(255))]
    pub email: String,
    #[validate(required, max_length(100))]
    pub phone: String,
    #[validate(required, max_length(1000))]
    pub message: String,
}
