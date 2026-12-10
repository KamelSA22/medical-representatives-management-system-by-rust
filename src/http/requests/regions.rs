use crate::models::{City, Municipality, Specialty};

#[laravel::input(fills = City)]
#[validate(authenticated)]
pub struct StoreCityRequest {
    #[validate(required, max_length(255), unique(City::name_en))]
    pub name_en: String,
    #[validate(required, max_length(255), unique(City::name_ar))]
    pub name_ar: String,
}

#[laravel::input(fills = City)]
#[validate(authenticated)]
pub struct UpdateCityRequest {
    #[validate(required, max_length(255), unique(City::name_en, ignore = route("city")))]
    pub name_en: String,
    #[validate(required, max_length(255), unique(City::name_ar, ignore = route("city")))]
    pub name_ar: String,
}

#[laravel::input(fills = Municipality)]
#[validate(authenticated)]
pub struct StoreMunicipalityRequest {
    #[validate(required, exists(City::id))]
    pub city_id: u64,
    #[validate(required, max_length(255), unique(Municipality::name_en))]
    pub name_en: String,
    #[validate(required, max_length(255), unique(Municipality::name_ar))]
    pub name_ar: String,
}

#[laravel::input(fills = Municipality)]
#[validate(authenticated)]
pub struct UpdateMunicipalityRequest {
    #[validate(required, exists(City::id))]
    pub city_id: u64,
    #[validate(required, max_length(255), unique(Municipality::name_en, ignore = route("municipality")))]
    pub name_en: String,
    #[validate(required, max_length(255), unique(Municipality::name_ar, ignore = route("municipality")))]
    pub name_ar: String,
}

#[laravel::input(fills = Specialty)]
#[validate(authenticated)]
pub struct StoreSpecialtyRequest {
    #[validate(required, max_length(255), unique(Specialty::name_en))]
    pub name_en: String,
    #[validate(required, max_length(255), unique(Specialty::name_ar))]
    pub name_ar: String,
}

#[laravel::input(fills = Specialty)]
#[validate(authenticated)]
pub struct UpdateSpecialtyRequest {
    #[validate(required, max_length(255), unique(Specialty::name_en, ignore = route("specialty")))]
    pub name_en: String,
    #[validate(required, max_length(255), unique(Specialty::name_ar, ignore = route("specialty")))]
    pub name_ar: String,
}
