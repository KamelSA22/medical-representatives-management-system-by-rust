use laravel::time::civil::Date;
use serde::Serialize;

#[laravel::query]
#[derive(Serialize)]
pub struct ReportFilters {
    pub date_from: Option<Date>,
    pub date_to: Option<Date>,
}

#[laravel::query]
#[derive(Serialize)]
pub struct CriticalSituationFilters {
    #[default = 15]
    #[validate(min_value(1), max_value(365))]
    pub days: i32,
}
