use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("doctors", |table| {
            table.id();
            table.string("first_name");
            table.string("last_name");
            table.string("email").unique();
            table.string("gender").default("male");
            table.string("status").default("active");
            table.foreign_id("specialty_id").constrained().restrict_on_delete();
            table.foreign_id("municipality_id").constrained().restrict_on_delete();
            table.decimal("clinic_latitude", 10, 7);
            table.decimal("clinic_longitude", 10, 7);
            table.text("address").nullable();
            table.text("bio").nullable();
            table.json("traits").default("[]");
            table.date("born_on").nullable();
            table.string("profile_pic").nullable();
            table.foreign_id("created_by").nullable().references("users").null_on_delete();
            table.timestamps();
        })
        .await
}
