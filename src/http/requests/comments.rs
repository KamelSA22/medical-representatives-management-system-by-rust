use crate::models::{Comment, Doctor};

#[laravel::input(fills = Comment)]
#[validate(authenticated)]
pub struct StoreCommentRequest {
    #[validate(required, exists(Doctor::id))]
    pub doctor_id: u64,
    #[validate(required, max_length(2000))]
    pub body: String,
}
