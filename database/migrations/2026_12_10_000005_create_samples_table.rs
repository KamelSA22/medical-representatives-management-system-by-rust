use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("samples", |table| {
            table.id();
            table.string("name_en");
            table.string("name_ar");
            table.text("description_en").nullable();
            table.text("description_ar").nullable();
            table.string("manufacturer");
            table.integer("quantity");
            table.date("expires_on");
            table.string("batch_number").nullable();
            table.string("image").nullable();
            table.timestamps();
        })
        .await
}
