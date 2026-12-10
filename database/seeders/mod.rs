use laravel::db::seeder;
use laravel::model::create;

use crate::models::{
    City, Doctor, Municipality, RepresentativeProfile, Role, Sample, Specialty, SupervisorProfile, User, Visit,
};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    create!(User::factory() {
        first_name: "Super",
        last_name: "Admin",
        email: "admin@example.com",
        password: "Password1",
        role: Role::SuperAdmin,
    })
    .await?;

    let supervisor = create!(SupervisorProfile::factory() {
        user: create!(User::factory().supervisor() { email: "supervisor@example.com", password: "Password1" }),
    })
    .await?;

    let damascus = create!(City {
        name_en: "Damascus",
        name_ar: "دمشق"
    })
    .await?;
    let aleppo = create!(City {
        name_en: "Aleppo",
        name_ar: "حلب"
    })
    .await?;
    let municipalities = create!([
        Municipality {
            city: &damascus,
            name_en: "Mazzeh",
            name_ar: "المزة"
        },
        Municipality {
            city: &damascus,
            name_en: "Abu Rummaneh",
            name_ar: "أبو رمانة"
        },
        Municipality {
            city: &aleppo,
            name_en: "Shahba",
            name_ar: "الشهباء"
        },
        Municipality {
            city: &aleppo,
            name_en: "Aziziyeh",
            name_ar: "العزيزية"
        },
    ])
    .await?;
    let specialties = create!([
        Specialty {
            name_en: "Cardiology",
            name_ar: "أمراض القلب"
        },
        Specialty {
            name_en: "Pediatrics",
            name_ar: "طب الأطفال"
        },
        Specialty {
            name_en: "Internal medicine",
            name_ar: "الداخلية"
        },
        Specialty {
            name_en: "Orthopedics",
            name_ar: "الجراحة العظمية"
        },
    ])
    .await?;
    Sample::factory().count(10).create().await?;

    for (municipality, specialty) in municipalities.iter().zip(&specialties) {
        let representative = create!(RepresentativeProfile::factory() {
            supervisor_id: supervisor.user_id,
        })
        .await?;
        representative.user.working_areas().attach(municipality).await?;

        let doctors = Doctor::factory()
            .count(3)
            .for_(Doctor::municipality, municipality)
            .for_(Doctor::specialty, specialty)
            .create()
            .await?;

        for doctor in &doctors {
            create!(Visit::factory() { doctor, representative_id: representative.user_id }).await?;
        }
    }

    Ok(())
}
