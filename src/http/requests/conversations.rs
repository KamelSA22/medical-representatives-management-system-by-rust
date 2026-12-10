use serde::Serialize;

use crate::models::{ConversationPolicy, Role, User};

#[laravel::query]
#[derive(Serialize)]
pub struct ContactFilters {
    #[validate(max_length(100))]
    pub name: Option<String>,
    pub role: Option<Role>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct StartConversationRequest {
    #[validate(required, exists(User::id))]
    pub user_id: u64,
}

#[laravel::input]
#[validate(authorize(ConversationPolicy::participate, route("conversation")))]
pub struct SendMessageRequest {
    #[validate(required, max_length(5000))]
    pub body: String,
}
