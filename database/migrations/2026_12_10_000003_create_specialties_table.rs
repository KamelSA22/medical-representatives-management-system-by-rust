use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("specialties", |table| {
            table.id();
            table.string("name_en").unique();
            table.string("name_ar").unique();
            table.timestamps();
        })
        .await
}
