use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{Doctor, User};

#[model]
pub struct Comment {
    pub id: u64,
    pub doctor_id: u64,
    pub representative_id: u64,
    pub body: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub doctor: BelongsTo<Doctor>,
    #[belongs_to(foreign_key = "representative_id")]
    pub representative: BelongsTo<User>,
}
