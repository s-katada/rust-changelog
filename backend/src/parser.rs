use crate::models::{ChangeEntry, Version};
use std::collections::HashMap;

const RELEASES_MD: &str = include_str!("../../data/RELEASES.md");

pub fn load_releases() -> Vec<Version> {
    parse_releases(RELEASES_MD)
}

pub fn parse_releases(content: &str) -> Vec<Version> {
    let mut versions: Vec<Version> = Vec::new();
    let mut current_version: Option<(String, String)> = None;
    let mut current_categories: HashMap<String, Vec<ChangeEntry>> = HashMap::new();
    let mut current_category: Option<String> = None;
    let mut current_entry: Option<String> = None;
    let mut prev_line: Option<&str> = None;

    for line in content.lines() {
        // Check for version header
        if let Some((ver, date)) = parse_version_header(line) {
            // Flush current entry
            if let (Some(ref cat), Some(entry)) = (&current_category, current_entry.take()) {
                current_categories
                    .entry(cat.clone())
                    .or_default()
                    .push(ChangeEntry {
                        description: clean_description(&entry),
                    });
            }
            // Save previous version
            if let Some((v, d)) = current_version.take() {
                if !current_categories.is_empty() {
                    versions.push(Version {
                        version: v,
                        date: d,
                        categories: current_categories,
                    });
                    current_categories = HashMap::new();
                }
            }
            current_version = Some((ver, date));
            current_category = None;
            prev_line = Some(line);
            continue;
        }

        // Check for category header: a line of dashes following a non-empty prev_line
        if line.starts_with("---") && line.chars().all(|c| c == '-') {
            if let Some(prev) = prev_line {
                let trimmed = prev.trim();
                if !trimmed.is_empty()
                    && !trimmed.starts_with("Version ")
                    && !trimmed.starts_with("==")
                {
                    // Flush current entry before switching category
                    if let (Some(ref cat), Some(entry)) = (&current_category, current_entry.take())
                    {
                        current_categories
                            .entry(cat.clone())
                            .or_default()
                            .push(ChangeEntry {
                                description: clean_description(&entry),
                            });
                    }
                    current_category = Some(trimmed.to_string());
                    prev_line = Some(line);
                    continue;
                }
            }
        }

        // Skip === lines, <a id="..."> tags, link reference definitions, empty lines
        if line.starts_with("===")
            || line.trim().starts_with("<a id=")
            || is_link_reference(line)
            || line.trim().is_empty()
        {
            // Flush if we hit a blank line and have accumulated text that isn't a continuation
            if line.trim().is_empty() {
                // Don't flush here - multi-line entries can have blank lines between
                // but standalone text paragraphs should not become entries
            }
            prev_line = Some(line);
            continue;
        }

        // Check for change entry (starts with "- ")
        if line.starts_with("- ") {
            // Flush previous entry
            if let (Some(ref cat), Some(entry)) = (&current_category, current_entry.take()) {
                current_categories
                    .entry(cat.clone())
                    .or_default()
                    .push(ChangeEntry {
                        description: clean_description(&entry),
                    });
            }
            current_entry = Some(line[2..].to_string());
            prev_line = Some(line);
            continue;
        }

        // Check for continuation line (indented, part of multi-line entry)
        if (line.starts_with("  ") || line.starts_with('\t')) && current_entry.is_some() {
            if let Some(ref mut entry) = current_entry {
                entry.push(' ');
                entry.push_str(line.trim());
            }
            prev_line = Some(line);
            continue;
        }

        // Non-list text within a category (e.g. "Refer to Rust's platform support page...")
        // Skip these lines - they are not change entries
        prev_line = Some(line);
    }

    // Flush final entry and version
    if let (Some(ref cat), Some(entry)) = (&current_category, current_entry.take()) {
        current_categories
            .entry(cat.clone())
            .or_default()
            .push(ChangeEntry {
                description: clean_description(&entry),
            });
    }
    if let Some((v, d)) = current_version.take() {
        if !current_categories.is_empty() {
            versions.push(Version {
                version: v,
                date: d,
                categories: current_categories,
            });
        }
    }

    versions
}

fn parse_version_header(line: &str) -> Option<(String, String)> {
    // Match "Version X.Y.Z (YYYY-MM-DD)"
    let line = line.trim();
    if !line.starts_with("Version ") {
        return None;
    }
    let rest = &line["Version ".len()..];
    let paren_start = rest.find('(')?;
    let paren_end = rest.find(')')?;
    let version = rest[..paren_start].trim().to_string();
    let date = rest[paren_start + 1..paren_end].trim().to_string();
    Some((version, date))
}

fn is_link_reference(line: &str) -> bool {
    // Match "[label]: url" at start of line
    let trimmed = line.trim();
    if !trimmed.starts_with('[') {
        return false;
    }
    if let Some(bracket_end) = trimmed.find("]: ") {
        // Make sure there's something between [ and ]
        bracket_end > 1
    } else {
        false
    }
}

fn clean_description(text: &str) -> String {
    let mut result = text.to_string();

    // Remove inline links: [text](url) -> text
    while let Some(start) = result.find('[') {
        if let Some(mid) = result[start..].find("](") {
            let mid = start + mid;
            if let Some(end) = result[mid..].find(')') {
                let end = mid + end;
                let link_text = &result[start + 1..mid].to_string();
                result = format!("{}{}{}", &result[..start], link_text, &result[end + 1..]);
                continue;
            }
        }
        // Check for reference-style links: [text][ref_id] -> text
        if let Some(mid) = result[start..].find("][") {
            let mid = start + mid;
            if let Some(end) = result[mid + 1..].find(']') {
                let end = mid + 1 + end;
                let link_text = &result[start + 1..mid].to_string();
                result = format!("{}{}{}", &result[..start], link_text, &result[end + 1..]);
                continue;
            }
        }
        break;
    }

    // Clean up backtick formatting is kept as-is (it's useful)
    result.trim().to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_version_header() {
        assert_eq!(
            parse_version_header("Version 1.94.0 (2026-03-05)"),
            Some(("1.94.0".to_string(), "2026-03-05".to_string()))
        );
        assert_eq!(parse_version_header("Not a version"), None);
    }

    #[test]
    fn test_clean_description_inline_link() {
        assert_eq!(
            clean_description("Some [text](https://example.com) here"),
            "Some text here"
        );
    }

    #[test]
    fn test_clean_description_reference_link() {
        assert_eq!(
            clean_description("Some [text][12345] here"),
            "Some text here"
        );
    }

    #[test]
    fn test_is_link_reference() {
        assert!(is_link_reference("[12345]: https://example.com"));
        assert!(is_link_reference("[platform-support-doc]: https://doc.rust-lang.org/rustc/platform-support.html"));
        assert!(!is_link_reference("- [Some change](url)"));
        assert!(!is_link_reference("regular text"));
    }

    #[test]
    fn test_parse_simple() {
        let content = r#"Version 1.0.0 (2024-01-01)
==========================

Language
--------
- [First change](https://example.com)
- [Second change](https://example.com)

Libraries
---------
- [Lib change](https://example.com)

Version 0.9.0 (2023-12-01)
===========================

Compiler
--------
- [Compiler change][12345]

[12345]: https://example.com
"#;
        let versions = parse_releases(content);
        assert_eq!(versions.len(), 2);
        assert_eq!(versions[0].version, "1.0.0");
        assert_eq!(versions[0].date, "2024-01-01");
        assert_eq!(versions[0].categories.len(), 2);
        assert_eq!(versions[0].categories["Language"].len(), 2);
        assert_eq!(
            versions[0].categories["Language"][0].description,
            "First change"
        );
        assert_eq!(versions[1].version, "0.9.0");
        assert_eq!(versions[1].categories["Compiler"][0].description, "Compiler change");
    }
}
