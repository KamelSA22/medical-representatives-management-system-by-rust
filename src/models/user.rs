use laravel::auth::{Access, Authenticatable, RememberToken, policy};
use laravel::db::Condition;
use laravel::hash::PasswordHash;
use laravel::mail::Address;
use laravel::model::{BelongsTo, BelongsToMany, Faker, HasMany, HasOne, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Municipality, RepresentativeProfile, SupervisorProfile, Visit};
use crate::support::{Gender, Status};

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum Role {
    SuperAdmin,
    Admin,
    Supervisor,
    MedicalRepresentative,
}

impl Role {
    pub const ADMINS: &[Role] = &[Role::SuperAdmin, Role::Admin];
    pub const STAFF: &[Role] = &[Role::SuperAdmin, Role::Admin, Role::Supervisor];
}

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    pub first_name: String,
    pub last_name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    pub role: Role,
    #[default]
    pub status: Status,
    #[default]
    pub gender: Gender,
    pub mobile_phone: Option<String>,
    pub address: Option<String>,
    pub profile_pic: Option<String>,
    #[serde(skip)]
    pub api_token: Option<String>,
    pub created_by: Option<u64>,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to(foreign_key = "created_by")]
    pub creator: BelongsTo<Option<User>>,
    #[has_one]
    pub supervisor_profile: HasOne<Option<SupervisorProfile>>,
    #[has_one]
    pub representative_profile: HasOne<Option<RepresentativeProfile>>,
    #[belongs_to_many(table = "working_areas")]
    pub working_areas: BelongsToMany<Municipality>,
    #[has_many(foreign_key = "representative_id")]
    pub visits: HasMany<Visit>,
}

impl User {
    /// Matches every word of `search` against the first or last name, so "Sara Ali" finds Sara Ali.
    pub fn named(search: &str) -> Option<Condition> {
        search
            .split_whitespace()
            .map(|word| User::first_name.contains(word) | User::last_name.contains(word))
            .reduce(|all, word| all & word)
    }

    pub fn supervised_by(supervisor: &User) -> Condition {
        User::representative_profile.exists_where(RepresentativeProfile::supervisor_id.eq(supervisor.id))
    }

    /// Supervisors see only their own team, while admins see every medical representative.
    pub fn representatives_visible_to(user: &User) -> Condition {
        let representatives = User::role.eq(Role::MedicalRepresentative);

        if user.is_supervisor() {
            representatives & User::supervised_by(user)
        } else {
            representatives
        }
    }

    pub fn full_name(&self) -> String {
        format!("{} {}", self.first_name, self.last_name)
    }

    pub fn is_active(&self) -> bool {
        self.status == Status::Active
    }

    pub fn is_admin(&self) -> bool {
        Role::ADMINS.contains(&self.role)
    }

    pub fn is_supervisor(&self) -> bool {
        self.role == Role::Supervisor
    }

    pub fn is_medical_representative(&self) -> bool {
        self.role == Role::MedicalRepresentative
    }
}

impl From<&User> for Address {
    fn from(user: &User) -> Self {
        Address::new(&user.email).with_name(user.full_name())
    }
}

pub struct UserPolicy;

#[policy]
impl UserPolicy {
    pub fn manage_admin(actor: &User, admin: &User) -> Access {
        Self::found(actor.role == Role::SuperAdmin && admin.is_admin())
    }

    pub fn delete_admin(actor: &User, admin: &User) -> Access {
        if actor.id == admin.id {
            return Access::deny("You can't delete your own account.");
        }

        Self::manage_admin(actor, admin)
    }

    pub fn manage_supervisor(actor: &User, supervisor: &User) -> Access {
        Self::found(actor.is_admin() && supervisor.is_supervisor())
    }

    pub async fn manage_medical_representative(actor: &User, representative: &User) -> laravel::Result<Access> {
        if !representative.is_medical_representative() {
            return Ok(Self::found(false));
        }

        if actor.is_admin() {
            return Ok(Access::allow());
        }

        let supervised = actor.is_supervisor()
            && User::query()
                .filter(User::id.eq(representative.id) & User::supervised_by(actor))
                .exists()
                .await?;

        Ok(Self::found(supervised))
    }
}

impl UserPolicy {
    fn found(allowed: bool) -> Access {
        if allowed {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            first_name: fake.first_name(),
            last_name: fake.last_name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            password: "password",
            role: Role::Admin,
        })
    }

    pub fn super_admin(self) -> Self {
        self.state(|user, _| user.role(Role::SuperAdmin))
    }

    pub fn supervisor(self) -> Self {
        self.state(|user, _| user.role(Role::Supervisor))
    }

    pub fn medical_representative(self) -> Self {
        self.state(|user, _| user.role(Role::MedicalRepresentative))
    }

    pub fn inactive(self) -> Self {
        self.state(|user, _| user.status(Status::Inactive))
    }
}
