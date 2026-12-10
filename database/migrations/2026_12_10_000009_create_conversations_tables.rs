use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("conversations", |table| {
            table.id();
            table.foreign_id("first_user_id").references("users").cascade_on_delete();
            table.foreign_id("second_user_id").references("users").cascade_on_delete();
            table.timestamps();

            table.unique(["first_user_id", "second_user_id"]);
        })
        .await?;

    tx.schema()
        .create("messages", |table| {
            table.id();
            table.foreign_id("conversation_id").constrained().cascade_on_delete();
            table.foreign_id("sender_id").references("users").cascade_on_delete();
            table.text("body");
            table.timestamp("read_at").nullable();
            table.timestamps();
        })
        .await
}
