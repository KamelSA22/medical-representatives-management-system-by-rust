use laravel::auth::Authenticate;
use laravel::prelude::*;
use laravel::routing::resource;

use crate::http::guards::ApiTokens;
use crate::http::handlers::api::{comments, sessions, tickets, visits};
use crate::http::middleware::require_role;
use crate::models::Role;

pub fn routes(route: &mut Router) {
    route.prefix("/medical-representative").group(|route| {
        route.post("/login", sessions::store);

        route
            .middleware((
                Authenticate::via::<ApiTokens>(),
                require_role(&[Role::MedicalRepresentative]),
            ))
            .group(|route| {
                route.post("/logout", sessions::destroy);
                resource!(visits::{index, show, update});
                resource!(comments::{store});
                resource!(tickets::{index, store, show});
                resource!(tickets::messages::{store});
            });
    });

    route.fallback(async || laravel::abort(404));
}
