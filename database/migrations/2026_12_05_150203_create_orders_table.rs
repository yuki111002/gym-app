use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("orders", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.integer("total_cents");
            table.string("status");
            table.timestamps();

            table.index(["user_id", "status"]);
            table.index(["created_at"]);
        })
        .await
}
