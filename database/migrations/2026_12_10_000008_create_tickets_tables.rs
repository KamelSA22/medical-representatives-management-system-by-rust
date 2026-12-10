use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tickets", |table| {
            table.id();
            table.foreign_id("representative_id").references("users").cascade_on_delete();
            table.foreign_id("supervisor_id").nullable().references("users").null_on_delete();
            table.string("title");
            table.text("description");
            table.string("status").default("open");
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("ticket_messages", |table| {
            table.id();
            table.foreign_id("ticket_id").constrained().cascade_on_delete();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.text("body");
            table.timestamp("read_at").nullable();
            table.timestamps();
        })
        .await
}
