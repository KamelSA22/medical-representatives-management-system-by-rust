use laravel::db::{self, col};
use laravel::time;
use serde::Serialize;

use crate::models::{Doctor, Role, Sample, Ticket, TicketStatus, User, Visit, VisitStatus};
use crate::services::critical_situation_service;

#[derive(Serialize)]
pub struct AdminDashboard {
    pub representatives: u64,
    pub supervisors: u64,
    pub visits: u64,
    pub doctors: u64,
    pub monthly_visits: MonthlyVisits,
    pub recent_visits: Vec<Visit>,
}

#[derive(Serialize)]
pub struct SupervisorDashboard {
    pub representatives: u64,
    pub visits: u64,
    pub doctors: u64,
    pub samples: u64,
    /// Every doctor with their specialty, to pin their clinics on a map.
    pub clinics: Vec<Doctor>,
    /// The first doctors who haven't had a completed visit in the last 15 days.
    pub overdue_doctors: Vec<Doctor>,
    pub open_tickets: Vec<Ticket>,
}

/// Each month of the year's visits, and the share of its finished visits that were completed.
#[derive(Serialize)]
pub struct MonthlyVisits {
    pub totals: [u64; 12],
    pub success_rates: [f64; 12],
}

#[derive(db::FromRow)]
struct MonthlyCount {
    month: i32,
    status: VisitStatus,
    visits: u64,
}

pub async fn for_admin() -> laravel::Result<AdminDashboard> {
    Ok(AdminDashboard {
        representatives: User::query()
            .filter(User::role.eq(Role::MedicalRepresentative))
            .count()
            .await?,
        supervisors: User::query().filter(User::role.eq(Role::Supervisor)).count().await?,
        visits: Visit::query().count().await?,
        doctors: Doctor::query().count().await?,
        monthly_visits: monthly_visits(time::today().year()).await?,
        recent_visits: Visit::query()
            .with((Visit::doctor, Visit::representative))
            .order_by(Visit::visit_date.desc())
            .order_by(Visit::id.desc())
            .limit(8)
            .get()
            .await?,
    })
}

pub async fn for_supervisor(supervisor: &User) -> laravel::Result<SupervisorDashboard> {
    Ok(SupervisorDashboard {
        representatives: User::query()
            .filter(User::representatives_visible_to(supervisor))
            .count()
            .await?,
        visits: Visit::query().filter(Visit::visible_to(supervisor)).count().await?,
        doctors: Doctor::query().count().await?,
        samples: Sample::query().count().await?,
        clinics: Doctor::query().with(Doctor::specialty).get().await?,
        overdue_doctors: critical_situation_service::overdue(15)
            .await?
            .into_iter()
            .take(5)
            .collect(),
        open_tickets: Ticket::query()
            .filter(Ticket::involving(supervisor) & Ticket::status.ne(TicketStatus::Closed))
            .with(Ticket::representative)
            .order_by(Ticket::id.desc())
            .limit(5)
            .get()
            .await?,
    })
}

async fn monthly_visits(year: i16) -> laravel::Result<MonthlyVisits> {
    let rows: Vec<MonthlyCount> = db::table("visits")
        .select((
            col("visit_date").month().alias("month"),
            col("status"),
            col("*").count().alias("visits"),
        ))
        .filter(col("visit_date").year().eq(year))
        .group_by([col("visit_date").month(), col("status")])
        .get()
        .await?;

    let mut totals = [0; 12];
    let mut completed = [0; 12];
    let mut finished = [0; 12];
    for row in rows {
        let month = (row.month - 1) as usize;
        totals[month] += row.visits;
        if row.status != VisitStatus::Scheduled {
            finished[month] += row.visits;
        }
        if row.status == VisitStatus::Completed {
            completed[month] += row.visits;
        }
    }

    let success_rates = std::array::from_fn(|month| Visit::success_rate(completed[month], finished[month]));

    Ok(MonthlyVisits { totals, success_rates })
}
