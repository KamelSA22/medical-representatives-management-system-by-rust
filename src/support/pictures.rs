use laravel::http::UploadedFile;
use laravel::storage;

pub async fn store(file: Option<&UploadedFile>, folder: &str) -> laravel::Result<Option<String>> {
    match file {
        Some(file) => Ok(Some(file.store(folder).disk("public").await?)),
        None => Ok(None),
    }
}

/// Stores `file` in place of `current`, returning the path the model should keep.
pub async fn replace(
    current: &Option<String>,
    file: Option<&UploadedFile>,
    folder: &str,
) -> laravel::Result<Option<String>> {
    let Some(stored) = store(file, folder).await? else {
        return Ok(current.clone());
    };

    delete(current.as_deref()).await?;

    Ok(Some(stored))
}

pub async fn delete(path: Option<&str>) -> laravel::Result<()> {
    if let Some(path) = path {
        storage::disk("public")?.delete(path).await?;
    }

    Ok(())
}
