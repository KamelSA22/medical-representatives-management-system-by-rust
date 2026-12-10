//! Account logic shared by admins, supervisors, and medical representatives.

use laravel::hash::Password;
use laravel::http::UploadedFile;
use laravel::model::{Fill, IntoEager};

use crate::models::{Role, User};
use crate::support::pictures;

pub async fn find(id: u64, relations: impl IntoEager<User>) -> laravel::Result<User> {
    User::query().with(relations).find_or_fail(id).await
}

pub async fn create(
    creator: &User,
    role: Role,
    details: impl Fill<User>,
    picture: Option<&UploadedFile>,
) -> laravel::Result<User> {
    let profile_pic = pictures::store(picture, "users").await?;

    User::create()
        .fill(details)
        .role(role)
        .created_by(creator.id)
        .profile_pic(profile_pic)
        .await
}

/// Saves the new details, keeping the current password and picture when none are sent.
pub async fn update(
    user: &mut User,
    details: impl Fill<User>,
    password: Option<&Password>,
    picture: Option<&UploadedFile>,
) -> laravel::Result<()> {
    let profile_pic = pictures::replace(&user.profile_pic, picture, "users").await?;

    let mut update = user.update().fill(details).profile_pic(profile_pic);
    if let Some(password) = password {
        update = update.password(password);
    }
    update.await?;

    Ok(())
}

pub async fn destroy(user: User) -> laravel::Result<()> {
    let profile_pic = user.profile_pic.clone();

    user.delete().await?;
    pictures::delete(profile_pic.as_deref()).await
}
