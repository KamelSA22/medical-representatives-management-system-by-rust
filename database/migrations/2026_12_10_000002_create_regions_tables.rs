use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("cities", |table| {
            table.id();
            table.string("name_en").unique();
            table.string("name_ar").unique();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("municipalities", |table| {
            table.id();
            table.foreign_id("city_id").constrained().restrict_on_delete();
            table.string("name_en").unique();
            table.string("name_ar").unique();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("working_areas", |table| {
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.foreign_id("municipality_id").constrained().cascade_on_delete();

            table.unique(["user_id", "municipality_id"]);
        })
        .await
}
