use app::http::handlers::{critical_situations, dashboard, medical_representatives, reports};
use app::models::{Doctor, RepresentativeProfile, User, Visit, VisitStatus};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time;

#[laravel::test]
async fn the_admin_dashboard_charts_this_years_visits(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let today = time::today();
    create!(Visit::factory() { visit_date: today, status: VisitStatus::Completed }).await?;
    create!(Visit::factory() { visit_date: today, status: VisitStatus::NotDone }).await?;
    let month = (today.month() - 1).to_string();

    app.get(route!(dashboard::show)?)
        .acting_as(&admin)
        .await
        .assert_inertia()
        .equals(&format!("monthly_visits.totals.{month}"), 2)
        .equals(&format!("monthly_visits.success_rates.{month}"), 50.0);

    Ok(())
}

#[laravel::test]
async fn representative_profiles_show_their_success_rate(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let profile = RepresentativeProfile::factory().create().await?;
    for status in [
        VisitStatus::Completed,
        VisitStatus::Completed,
        VisitStatus::Cancelled,
        VisitStatus::Scheduled,
    ] {
        create!(Visit::factory() { representative_id: profile.user_id, status }).await?;
    }

    app.get(route!(medical_representatives::show, profile.user_id)?)
        .acting_as(&admin)
        .await
        .assert_inertia()
        .equals("stats.completed_visits", 2)
        .equals("stats.incomplete_visits", 1)
        .satisfies("stats.success_rate", |rate: f64| (rate - 66.67).abs() < 0.001);

    Ok(())
}

#[laravel::test]
async fn critical_situations_list_overdue_and_unvisited_doctors(app: Application) -> laravel::Result<()> {
    let supervisor = User::factory().supervisor().create().await?;
    let long_ago = time::today().checked_sub(30.days())?;
    let overdue = Doctor::factory().create().await?;
    create!(Visit::factory() { doctor: &overdue, visit_date: long_ago, status: VisitStatus::Completed }).await?;
    let recent = Doctor::factory().create().await?;
    create!(Visit::factory() { doctor: &recent, visit_date: time::today(), status: VisitStatus::Completed }).await?;
    let never = Doctor::factory().create().await?;

    app.get(route!(critical_situations::index)?)
        .acting_as(&supervisor)
        .await
        .assert_inertia()
        .has_count("overdue", 1)
        .equals("overdue.0.id", overdue.id)
        .has_count("never_visited", 1)
        .equals("never_visited.0.id", never.id);

    Ok(())
}

#[laravel::test]
async fn reports_count_visits_by_status_within_the_dates(app: Application) -> laravel::Result<()> {
    let admin = User::factory().create().await?;
    let today = time::today();
    create!(Visit::factory() { visit_date: today, status: VisitStatus::Completed }).await?;
    create!(Visit::factory() { visit_date: today.checked_sub(60.days())?, status: VisitStatus::Completed }).await?;
    let from = today.checked_sub(7.days())?.to_string();

    app.get(format!("{}?date_from={from}", route!(reports::index)?))
        .acting_as(&admin)
        .await
        .assert_inertia()
        .equals("report.visits.completed", 1);

    Ok(())
}
