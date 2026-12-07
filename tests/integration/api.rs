use laravel::testing::prelude::*;

#[laravel::test]
async fn the_api_reports_laravels_version(app: Application) {
    app.get("/api/version")
        .await
        .assert_ok()
        .assert_json(json!({ "laravel": laravel::VERSION }));
}

#[test]
fn server_config_respects_host_and_port_env_vars() {
    let default_app = app::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .with_envs([("HOST", ""), ("PORT", ""), ("SERVER_HOST", ""), ("SERVER_PORT", "")])
        .create();
    assert_eq!(default_app.config().server.host, "127.0.0.1");
    assert_eq!(default_app.config().server.port, 8000);

    let host_only_app = app::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .with_envs([
            ("HOST", "0.0.0.0"),
            ("PORT", ""),
            ("SERVER_HOST", ""),
            ("SERVER_PORT", ""),
        ])
        .create();
    assert_eq!(host_only_app.config().server.host, "0.0.0.0");
    assert_eq!(host_only_app.config().server.port, 8000);

    let render_app = app::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .with_envs([
            ("HOST", "0.0.0.0"),
            ("PORT", "10000"),
            ("SERVER_HOST", ""),
            ("SERVER_PORT", ""),
        ])
        .create();
    assert_eq!(render_app.config().server.host, "0.0.0.0");
    assert_eq!(render_app.config().server.port, 10000);

    let explicit_app = app::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .with_envs([
            ("HOST", "0.0.0.0"),
            ("PORT", "10000"),
            ("SERVER_HOST", "127.0.0.1"),
            ("SERVER_PORT", "9000"),
        ])
        .create();
    assert_eq!(explicit_app.config().server.host, "127.0.0.1");
    assert_eq!(explicit_app.config().server.port, 9000);
}
