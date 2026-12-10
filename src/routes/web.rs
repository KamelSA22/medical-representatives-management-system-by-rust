use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::PreventRequestForgery;
use laravel::prelude::*;
use laravel::routing::resource;

use crate::http::handlers::{
    account, admins, cities, contact_messages, conversations, critical_situations, dashboard, doctors, locale,
    medical_representatives, municipalities, password, password_reset_links, password_resets, reports, samples,
    sessions, settings, specialties, supervisors, tickets, visit_cancellations, visits, website,
};
use crate::http::middleware::require_role;
use crate::models::Role;

pub fn routes(route: &mut Router) {
    route.get("/", website::home);
    route.get("/about", website::about);
    route.get("/contact", website::contact);
    route.post("/contact", contact_messages::store);
    resource!(locale::{update}).single();

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", sessions::create);
        route.post("/login", sessions::store);
        route.get("/forgot-password", password_reset_links::create);
        route.post("/forgot-password", password_reset_links::store);
        route.get("/reset-password/{token}", password_resets::create);
        route.post("/reset-password", password_resets::store);
    });

    route
        .middleware((Authenticate, require_role(Role::STAFF)))
        .group(|route| {
            route.post("/logout", sessions::destroy);
            route.get("/dashboard", dashboard::show);
            resource!(account::{show, update}).single();
            resource!(password::{edit, update}).single();

            resource!(specialties::{index, store, update, destroy});
            resource!(doctors);
            resource!(doctors::medical_representatives::{index});
            resource!(medical_representatives).parameters([("medical_representatives", "user")]);
            resource!(visits::{index, create, store, show});
            route.post("/visits/{visit}/cancellation", visit_cancellations::store);
            resource!(conversations::{index, create, store, show});
            resource!(conversations::messages::{store});
        });

    route
        .middleware((Authenticate, require_role(Role::ADMINS)))
        .group(|route| {
            resource!(supervisors).parameters([("supervisors", "user")]);
            resource!(cities::{index, store, update, destroy});
            resource!(municipalities::{store, update, destroy});
            resource!(reports::{index});
            resource!(settings::{edit, update}).single();
        });

    route
        .middleware((Authenticate, require_role(&[Role::SuperAdmin])))
        .group(|route| {
            resource!(admins).parameters([("admins", "user")]);
        });

    route
        .middleware((Authenticate, require_role(&[Role::Supervisor])))
        .group(|route| {
            resource!(samples);
            resource!(critical_situations::{index});
            resource!(tickets::{index, show, update});
            resource!(tickets::messages::{store});
        });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
