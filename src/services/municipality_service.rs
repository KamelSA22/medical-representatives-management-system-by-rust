use laravel::model::{create, update};

use crate::http::requests::regions::{StoreMunicipalityRequest, UpdateMunicipalityRequest};
use crate::models::Municipality;

pub async fn store(request: StoreMunicipalityRequest) -> laravel::Result<Municipality> {
    create!(Municipality { ..request }).await
}

pub async fn update(municipality: &mut Municipality, request: UpdateMunicipalityRequest) -> laravel::Result<()> {
    update!(municipality { ..request }).await
}

/// A municipality can be deleted only once no doctor works in it.
pub async fn can_delete(municipality: &Municipality) -> laravel::Result<bool> {
    Ok(!municipality.doctors().exists().await?)
}

pub async fn destroy(municipality: Municipality) -> laravel::Result<()> {
    municipality.delete().await
}
