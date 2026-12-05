use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("service_packages", |table| {
            table.id();
            table.string("name");
            table.string("package_type");
            table.text("description").nullable();
            table.integer("duration_days");
            table.integer("price_cents");
            table.boolean("is_active").default(true);
            table.timestamps();

            table.index(["package_type", "is_active"]);
        })
        .await
}
