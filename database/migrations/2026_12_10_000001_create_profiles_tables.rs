use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("supervisor_profiles", |table| {
            table.id();
            table.foreign_id("user_id").unique().constrained().cascade_on_delete();
            table.string("performance_rating");
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("representative_profiles", |table| {
            table.id();
            table.foreign_id("user_id").unique().constrained().cascade_on_delete();
            table.foreign_id("supervisor_id").nullable().references("users").null_on_delete();
            table.string("qualification");
            table.text("work_experience");
            table.date("joined_on");
            table.timestamps();
        })
        .await
}
