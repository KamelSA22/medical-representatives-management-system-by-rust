use laravel::prelude::*;

use crate::http::requests::auth::ChangeLocaleRequest;

pub async fn update(session: Session, Valid(request): Valid<ChangeLocaleRequest>) -> Redirect {
    session.put("locale", request.locale);

    Redirect::back()
}
