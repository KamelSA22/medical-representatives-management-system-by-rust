use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::medical_representatives::{
    MedicalRepresentativeFilters, StoreMedicalRepresentativeRequest, UpdateMedicalRepresentativeRequest,
};
use crate::models::{Municipality, RepresentativeProfile, User, UserPolicy};
use crate::services::{city_service, medical_representative_service, supervisor_service, user_service};

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<MedicalRepresentativeFilters>,
) -> laravel::Result<Page> {
    let relations = (
        User::representative_profile.with(RepresentativeProfile::supervisor),
        User::creator,
    );
    let representatives = medical_representative_service::all(&user, &filters, relations)
        .await?
        .appends(&filters);

    Ok(inertia::render(
        "MedicalRepresentatives/Index",
        props! { representatives, filters },
    ))
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let cities = city_service::all().await?;
    let supervisors = supervisors_for(&user).await?;

    Ok(inertia::render(
        "MedicalRepresentatives/Create",
        props! { cities, supervisors },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(request): Valid<StoreMedicalRepresentativeRequest>,
) -> laravel::Result<Redirect> {
    medical_representative_service::store(&user, &request).await?;

    inertia::flash("success", "Medical representative created.")?;
    Ok(redirect!(index))
}

pub async fn show(Authenticated(user): Authenticated<User>, representative: User) -> laravel::Result<Page> {
    user.authorize(UserPolicy::manage_medical_representative, &representative)
        .await?;

    let relations = (
        User::representative_profile.with(RepresentativeProfile::supervisor),
        User::working_areas.with(Municipality::city),
    );
    let representative = user_service::find(representative.id, relations).await?;
    let todays_visits = medical_representative_service::todays_visits(&representative).await?;
    let stats = medical_representative_service::stats(&representative).await?;

    Ok(inertia::render(
        "MedicalRepresentatives/Show",
        props! { representative, todays_visits, stats },
    ))
}

pub async fn edit(Authenticated(user): Authenticated<User>, representative: User) -> laravel::Result<Page> {
    user.authorize(UserPolicy::manage_medical_representative, &representative)
        .await?;

    let representative =
        user_service::find(representative.id, (User::representative_profile, User::working_areas)).await?;
    let cities = city_service::all().await?;
    let supervisors = supervisors_for(&user).await?;

    Ok(inertia::render(
        "MedicalRepresentatives/Edit",
        props! { representative, cities, supervisors },
    ))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut representative: User,
    Valid(request): Valid<UpdateMedicalRepresentativeRequest>,
) -> laravel::Result<Redirect> {
    medical_representative_service::update(&user, &mut representative, &request).await?;

    inertia::flash("success", "Medical representative updated.")?;
    Ok(redirect!(index))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, representative: User) -> laravel::Result<Redirect> {
    user.authorize(UserPolicy::manage_medical_representative, &representative)
        .await?;

    user_service::destroy(representative).await?;

    inertia::flash("success", "Medical representative deleted.")?;
    Ok(redirect!(index))
}

/// Only admins choose a supervisor; a supervisor's new representatives join their own team.
async fn supervisors_for(user: &User) -> laravel::Result<Vec<User>> {
    if user.is_admin() {
        supervisor_service::active().await
    } else {
        Ok(Vec::new())
    }
}
