# Catalog format: dolphy-plugins-v1

index.json is the canonical source of truth. Its top-level object contains format, count and plugins. The format value is dolphy-plugins-v1.

Each plugin record uses these fields:

| Field | Meaning |
|---|---|
| id | Stable numeric catalog ID. Do not recycle it. |
| name | Display name. |
| version | Upstream version supplied by the author. |
| author | Original author attribution. |
| description | Localized description object; prefer en and retain ru when present. |
| file | Repository-relative path to the original .dolphyplugin package. |
| download_url | HTTPS raw-content URL for that package. |
| post_url | Optional source/community announcement URL. |
| updated_at | Last-known catalog update time; not necessarily a signed release timestamp. |

## Client integration

Fetch https://raw.githubusercontent.com/krishna3163/Dolphy-app-Plugins/main/index.json, or fetch that specific file through GitHub Contents API and decode its content. Never parse the repository root listing as a plugin catalog. Tolerate unknown fields and missing optional descriptions. Show name, version, author, description, update time, source link and download action. Require HTTPS and validate package URLs against the expected repository.

The current format does not define checksums, signatures, minimum Android/Dolphy versions, declared permissions, screenshots, categories or verified status. Consumers must not fabricate these values. Add optional fields compatibly; change the format only for breaking changes.
