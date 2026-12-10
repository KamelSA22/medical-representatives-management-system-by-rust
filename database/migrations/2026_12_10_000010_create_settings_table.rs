use laravel::db::{self, AnyTransaction};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("settings", |table| {
            table.id();
            table.string("platform_name");
            table.string("logo").nullable();
            table.string("timezone").default("UTC");
            table.timestamps();
        })
        .await?;

    db::query!(
        tx,
        "INSERT INTO settings (platform_name, created_at, updated_at) \
         VALUES ('MedRep Manager', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)"
    )
        .insert()
        .await?;

    Ok(())
}
