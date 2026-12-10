mod handle_inertia_requests;

use laravel::auth::Auth;
use laravel::http::{Next, middleware};
use laravel::prelude::*;

use crate::models::{Role, User};

pub use handle_inertia_requests::HandleInertiaRequests;

/// Lets through only active users who hold one of `roles`.
#[middleware]
pub async fn require_role(
    auth: Auth<User>,
    request: Request,
    next: Next,
    roles: &'static [Role],
) -> laravel::Result<Response> {
    let allowed = auth
        .user()
        .await?
        .is_some_and(|user| user.is_active() && roles.contains(&user.role));

    laravel::abort_unless(allowed, 403)?;

    Ok(next.run(request).await)
}
