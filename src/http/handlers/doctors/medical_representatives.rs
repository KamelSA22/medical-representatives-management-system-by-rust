use laravel::prelude::*;

use crate::models::{Doctor, User};
use crate::services::medical_representative_service;

/// The representatives who can visit this doctor, for the visit form's select box.
pub async fn index(Authenticated(user): Authenticated<User>, doctor: Doctor) -> laravel::Result<Json<Vec<User>>> {
    let representatives = medical_representative_service::available_for(&user, &doctor).await?;

    Ok(Json(representatives))
}
