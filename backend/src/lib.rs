use axum::{routing::get, Router};
use std::sync::Arc;
use tower_service::Service;
use worker::*;

mod handlers;
mod models;
mod parser;

fn router() -> Router {
    let versions = Arc::new(parser::load_releases());

    Router::new()
        .route("/api/versions", get(handlers::list_versions))
        .route("/api/versions/:version", get(handlers::get_version))
        .route("/api/compare", get(handlers::compare_versions))
        .with_state(versions)
}

#[event(fetch)]
async fn fetch(req: HttpRequest, _env: Env, _ctx: Context) -> Result<HttpResponse> {
    console_error_panic_hook::set_once();

    let mut app = router();

    let resp = app.call(req).await.map_err(|err| {
        worker::Error::RustError(format!("axum error: {}", err))
    })?;

    // Add CORS headers
    let (mut parts, body) = resp.into_parts();
    parts
        .headers
        .insert("Access-Control-Allow-Origin", "*".parse().unwrap());
    parts.headers.insert(
        "Access-Control-Allow-Methods",
        "GET, OPTIONS".parse().unwrap(),
    );
    parts.headers.insert(
        "Access-Control-Allow-Headers",
        "Content-Type".parse().unwrap(),
    );

    Ok(http::Response::from_parts(parts, body))
}
