use laravel::hash::Password;

#[laravel::input]
#[validate(anyone)]
pub struct LoginRequest {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
}

#[laravel::input]
#[validate(anyone)]
pub struct ForgotPasswordRequest {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct ResetPasswordRequest {
    #[validate(required)]
    pub token: String,
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Password,
}

#[laravel::query]
pub struct ResetLinkQuery {
    #[default]
    pub email: String,
}

#[laravel::input]
#[validate(anyone)]
pub struct ChangeLocaleRequest {
    #[validate(required, one_of("en", "ar"))]
    pub locale: String,
}
