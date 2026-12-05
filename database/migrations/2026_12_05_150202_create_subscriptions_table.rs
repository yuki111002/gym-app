use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("subscriptions", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table
                .foreign_id("service_package_id")
                .constrained()
                .restrict_on_delete();
            table.string("status");
            table.timestamp("starts_at").nullable();
            table.timestamp("ends_at").nullable();
            table.timestamps();

            table.index(["user_id", "status"]);
            table.index(["service_package_id"]);
            table.index(["ends_at"]);
        })
        .await
}
