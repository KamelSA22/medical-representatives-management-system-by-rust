use crate::models::User;
use laravel::model::{MorphOne, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, PartialEq, Serialize, Deserialize, Enum, Debug)]
#[serde(rename_all = "snake_case")]
pub enum Gender {
    Male,
    Female,
}
#[derive(Clone, Copy, PartialEq, Serialize, Deserialize, Enum, Debug)]
#[serde(rename_all = "snake_case")]
pub enum Status {
    Active,
    Inactive,
}

#[model]
pub struct Admin {
    pub id: u64,
    pub profile_pic: Option<String>,
    pub first_name: String,
    pub last_name: String,
    pub mobile_phone: Option<String>,

    #[default]
    pub gender: Gender,

    pub address: Option<String>,

    #[default]
    pub status: Status,

    pub created_by: Option<u64>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
    pub deleted_at: Option<Timestamp>,

    #[morph_one(User::userable)]
    pub user: MorphOne<User>,
}
