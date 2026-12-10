use laravel::model::model;
use laravel::time::Timestamp;

/// The platform-wide settings, kept in the table's single row.
#[model]
pub struct Setting {
    pub id: u64,
    pub platform_name: String,
    pub logo: Option<String>,
    #[default]
    pub timezone: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Setting {
    pub async fn current() -> laravel::Result<Setting> {
        Setting::query().order_by(Setting::id.asc()).first_or_fail().await
    }
}
