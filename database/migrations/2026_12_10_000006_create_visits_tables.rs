use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("visits", |table| {
            table.id();
            table.foreign_id("doctor_id").constrained().cascade_on_delete();
            table.foreign_id("representative_id").references("users").cascade_on_delete();
            table.date("visit_date");
            table.time("expected_time");
            table.string("status").default("scheduled");
            table.text("supervisor_notes").nullable();
            table.text("representative_notes").nullable();
            table.foreign_id("created_by").nullable().references("users").null_on_delete();
            table.timestamps();

            table.index(["representative_id", "visit_date"]);
        })
        .await?;

    tx.schema()
        .create("sample_visit", |table| {
            table.foreign_id("sample_id").constrained().cascade_on_delete();
            table.foreign_id("visit_id").constrained().cascade_on_delete();
            table.boolean("delivered").default(false);

            table.unique(["sample_id", "visit_id"]);
        })
        .await
}
