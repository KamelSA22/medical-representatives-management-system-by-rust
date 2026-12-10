use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("users", |table| {
            table.id();
            table.string("first_name");
            table.string("last_name");
            table.string("email").unique();
            table.timestamp("email_verified_at").nullable();
            table.string("password");
            table.string("role").index();
            table.string("status").default("active");
            table.string("gender").default("male");
            table.string("mobile_phone").nullable();
            table.text("address").nullable();
            table.string("profile_pic").nullable();
            table.string("api_token").nullable().unique();
            table.foreign_id("created_by").nullable().references("users").null_on_delete();
            table.remember_token();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("sessions", |table| {
            table.string("id").primary();
            table.big_integer("user_id").nullable().index();
            table.string("ip_address").length(45).nullable();
            table.text("user_agent").nullable();
            table.long_text("payload");
            table.timestamp("last_activity").index();
        })
        .await
}
