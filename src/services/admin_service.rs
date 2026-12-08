use laravel::db;
use laravel::model::{create, update};
use laravel::pagination::Paginator;
use laravel::prelude::*;
use laravel::storage;
use laravel::validation::invalid;

use crate::http::requests::index_admin::IndexAdminRequest;
use crate::http::requests::store_admin::StoreAdminRequest;
use crate::http::requests::update_admin::UpdateAdminRequest;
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

pub async fn update(mut admin: Admin, request: UpdateAdminRequest) -> laravel::Result<Admin> {
    let mut user = admin.user().first().await?.or_abort(404)?;
    let email_taken = User::query()
        .filter(User::email.eq(&request.email) & !User::id.eq(user.id))
        .exists()
        .await?;

    if email_taken {
        invalid!(email =>"The email has already been taken.");
    }
    let old_pic = admin.profile_pic.clone();

    let new_pic = match &request.profile_pic {
        Some(file) => Some(file.store("admins").disk("public").await?),
        None => None,
    };
    let saved = db::transaction(async |_| {
        update!(admin {
            first_name: &request.first_name,
            last_name: &request.last_name,
            profile_pic: new_pic.clone().or(old_pic.clone()),
            mobile_phone: request.mobile_phone,
            address: request.address,
            gender: request.gender.unwrap_or(admin.gender),
            status: request.status,
        })
        .await?;
        update!(user {
            name: format!("{} {}", request.first_name, request.last_name),
            email: request.email,
        })
        .await?;
        if let Some(password) = &request.password {
            update!(user { password }).await?;
        }
        Ok(())
    })
    .await;
    let disk = storage::disk("public")?;
    match (&saved, &new_pic, &old_pic) {
        (Err(_), Some(new), _) => disk.delete(new).await?,
        (Ok(_), Some(_), Some(old)) => disk.delete(old).await?,
        _ => {}
    }
    saved?;
    Ok(admin)
}
pub async fn destroy(admin: Admin) -> laravel::Result<()> {
    let user = admin.user().first().await?;
    let profile_pic = admin.profile_pic.clone();

    db::transaction(async |_| {
        admin.delete().await?;

        if let Some(user) = user {
            user.delete().await?;
        }

        Ok(())
    })
    .await?;

    if let Some(path) = profile_pic {
        storage::disk("public")?.delete(&path).await?;
    }

    Ok(())
}
