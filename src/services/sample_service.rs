use laravel::pagination::Paginator;

use crate::http::requests::samples::{SampleFilters, SampleRequest};
use crate::models::Sample;
use crate::support::pictures;

pub async fn all(filters: &SampleFilters) -> laravel::Result<Paginator<Sample>> {
    let samples = Sample::query()
        .filter(filters.name.as_deref().map(Sample::named))
        .filter(
            filters
                .manufacturer
                .as_deref()
                .map(|name| Sample::manufacturer.contains(name)),
        )
        .filter(
            filters
                .batch_number
                .as_deref()
                .map(|number| Sample::batch_number.eq(number)),
        )
        .order_by(Sample::id.desc())
        .paginate(15)
        .await?;

    Ok(samples)
}

/// Samples still in stock, which can be handed out on a visit.
pub async fn in_stock() -> laravel::Result<Vec<Sample>> {
    Sample::query()
        .filter(Sample::quantity.gt(0))
        .order_by(Sample::name_en.asc())
        .get()
        .await
}

pub async fn store(request: &SampleRequest) -> laravel::Result<Sample> {
    let image = pictures::store(request.image.as_ref(), "samples").await?;

    Sample::create().fill(request).image(image).await
}

pub async fn update(sample: &mut Sample, request: &SampleRequest) -> laravel::Result<()> {
    let image = pictures::replace(&sample.image, request.image.as_ref(), "samples").await?;

    sample.update().fill(request).image(image).await?;

    Ok(())
}

pub async fn destroy(sample: Sample) -> laravel::Result<()> {
    let image = sample.image.clone();

    sample.delete().await?;
    pictures::delete(image.as_deref()).await
}
