use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("admins", |table| {
            table.id();
            table.text("profile_pic").nullable();
            table.string("first_name");
            table.string("last_name");
            table.string("mobile_phone").nullable();
            table.string("gender").default("male");
            table.text("address").nullable();
            table.string("status").default("active");
            table.foreign_id("created_by").nullable().references("users").cascade_on_delete().cascade_on_update();
            table.soft_deletes();
            table.timestamps();
            
        })
        .await
}
