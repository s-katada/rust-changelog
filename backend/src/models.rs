use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct ChangeEntry {
    pub description: String,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct Version {
    pub version: String,
    pub date: String,
    pub categories: HashMap<String, Vec<ChangeEntry>>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct VersionSummary {
    pub version: String,
    pub date: String,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct VersionListResponse {
    pub versions: Vec<VersionSummary>,
}

#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct CompareResponse {
    pub from: String,
    pub to: String,
    pub versions: Vec<Version>,
}
