use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("attendance_logs", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("status");
            table.timestamp("checked_in_at");
            table.timestamps();

            table.index(["user_id", "checked_in_at"]);
            table.index(["checked_in_at"]);
        })
        .await
}
