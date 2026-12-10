use laravel::model::{create, update};

use crate::http::requests::regions::{StoreSpecialtyRequest, UpdateSpecialtyRequest};
use crate::models::Specialty;

/// Every specialty with its number of doctors, sorted by name.
pub async fn all() -> laravel::Result<Vec<Specialty>> {
    Specialty::query()
        .with_count(Specialty::doctors)
        .order_by(Specialty::name_en.asc())
        .get()
        .await
}

pub async fn store(request: StoreSpecialtyRequest) -> laravel::Result<Specialty> {
    create!(Specialty { ..request }).await
}

pub async fn update(specialty: &mut Specialty, request: UpdateSpecialtyRequest) -> laravel::Result<()> {
    update!(specialty { ..request }).await
}

/// A specialty can be deleted only once no doctor has it.
pub async fn can_delete(specialty: &Specialty) -> laravel::Result<bool> {
    Ok(!specialty.doctors().exists().await?)
}

pub async fn destroy(specialty: Specialty) -> laravel::Result<()> {
    specialty.delete().await
}
