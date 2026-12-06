use laravel::model::create;
use laravel::pagination::Paginator;
use laravel::prelude::*;
use laravel::storage;

use crate::http::requests::index_admin::IndexAdminRequest;
use crate::http::requests::store_admin::StoreAdminRequest;
use crate::models::{Admin, Gender, User};

pub async fn all(filters: &IndexAdminRequest) -> laravel::Result<Paginator<Admin>> {
    let admins = Admin::query()
        .with(Admin::user)
        .filter(
            filters
                .name
                .as_ref()
                .map(|name| Admin::user.exists_where(User::name.contains(name))),
        )
        .filter(
            filters
                .email
                .as_ref()
                .map(|email| Admin::user.exists_where(User::email.eq(email))),
        )
        .filter(filters.status.map(|status| Admin::status.eq(status)))
        .order_by(Admin::id.desc())
        .paginate(15)
        .await?;

    Ok(admins)
}
pub async fn store(request: StoreAdminRequest, created_by: &User) -> laravel::Result<Admin> {
    let profile_pic = match &request.profile_pic {
        Some(file) => Some(file.store("admins").disk("public").await?),
        None => None,
    };
    let admin = create!(Admin {
        first_name: &request.first_name,
        last_name: &request.last_name,
        profile_pic: profile_pic.clone(),
        mobile_phone: request.mobile_phone,
        address: request.address,
        gender: request.gender.unwrap_or(Gender::Male),
        status: request.status,
        created_by: created_by.id,
        user: User {
            name: format!("{} {}", request.first_name, request.last_name),
            email: request.email,
            password: &request.password,
        }
    })
    .await;
      if admin.is_err()
        && let Some(path) = &profile_pic
    {
        storage::disk("public")?.delete(path).await?;
    }

    admin
}
