use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("comments", |table| {
            table.id();
            table.foreign_id("doctor_id").constrained().cascade_on_delete();
            table.foreign_id("representative_id").references("users").cascade_on_delete();
            table.text("body");
            table.timestamps();
        })
        .await
}
