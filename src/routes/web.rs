use crate::http::handlers::admin;
use crate::http::handlers::welcome;
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
    route.get("list", admin::index);
}
