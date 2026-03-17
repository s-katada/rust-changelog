use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    response::IntoResponse,
    Json,
};
use serde::Deserialize;
use std::sync::Arc;

use crate::models::{CompareResponse, Version, VersionListResponse, VersionSummary};

pub type AppState = Arc<Vec<Version>>;

pub async fn list_versions(State(versions): State<AppState>) -> Json<VersionListResponse> {
    let summaries: Vec<VersionSummary> = versions
        .iter()
        .map(|v| VersionSummary {
            version: v.version.clone(),
            date: v.date.clone(),
        })
        .collect();
    Json(VersionListResponse {
        versions: summaries,
    })
}

pub async fn get_version(
    State(versions): State<AppState>,
    Path(version): Path<String>,
) -> Result<Json<Version>, StatusCode> {
    versions
        .iter()
        .find(|v| v.version == version)
        .cloned()
        .map(Json)
        .ok_or(StatusCode::NOT_FOUND)
}

#[derive(Deserialize)]
pub struct CompareQuery {
    pub from: String,
    pub to: String,
}

pub async fn compare_versions(
    State(versions): State<AppState>,
    Query(query): Query<CompareQuery>,
) -> Result<Json<CompareResponse>, impl IntoResponse> {
    let from_idx = versions.iter().position(|v| v.version == query.from);
    let to_idx = versions.iter().position(|v| v.version == query.to);

    match (from_idx, to_idx) {
        (Some(from), Some(to)) => {
            // Versions are ordered newest first, so "from" should have a higher index
            let (start, end) = if from > to { (to, from) } else { (from, to) };
            let range: Vec<Version> = versions[start..=end].to_vec();
            Ok(Json(CompareResponse {
                from: query.from,
                to: query.to,
                versions: range,
            }))
        }
        _ => Err(StatusCode::NOT_FOUND),
    }
}
