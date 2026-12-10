use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::http::requests::samples::{SampleFilters, SampleRequest};
use crate::models::Sample;
use crate::services::sample_service;

pub async fn index(Query(filters): Query<SampleFilters>) -> laravel::Result<Page> {
    let samples = sample_service::all(&filters).await?.appends(&filters);

    Ok(inertia::render("Samples/Index", props! { samples, filters }))
}

pub async fn create() -> Page {
    inertia::render("Samples/Create", ())
}

pub async fn store(Valid(request): Valid<SampleRequest>) -> laravel::Result<Redirect> {
    sample_service::store(&request).await?;

    inertia::flash("success", "Sample created.")?;
    Ok(redirect!(index))
}

pub async fn edit(sample: Sample) -> Page {
    inertia::render("Samples/Edit", props! { sample })
}

pub async fn update(mut sample: Sample, Valid(request): Valid<SampleRequest>) -> laravel::Result<Redirect> {
    sample_service::update(&mut sample, &request).await?;

    inertia::flash("success", "Sample updated.")?;
    Ok(redirect!(index))
}

pub async fn destroy(sample: Sample) -> laravel::Result<Redirect> {
    sample_service::destroy(sample).await?;

    inertia::flash("success", "Sample deleted.")?;
    Ok(redirect!(index))
}
