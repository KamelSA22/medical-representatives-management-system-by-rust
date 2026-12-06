use serde::Serialize;

use crate::models::Status;

#[laravel::query]
#[derive(Serialize)]
pub struct IndexAdminRequest {
    pub name: Option<String>,

    #[validate(email)]
    pub email: Option<String>,

    pub status: Option<Status>,
}
