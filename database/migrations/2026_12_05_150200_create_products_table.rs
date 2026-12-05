use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("products", |table| {
            table.id();
            table.string("name");
            table.string("category");
            table.text("description").nullable();
            table.integer("price_cents");
            table.integer("stock").default(0);
            table.string("variant").nullable();
            table.string("image_url").nullable();
            table.boolean("is_active").default(true);
            table.timestamps();

            table.index(["category", "is_active"]);
        })
        .await
}
