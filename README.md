# Dolphy App Plugins

Community catalog of 45 Dolphy plugin packages. Original package files, stable IDs and the existing dolphy-plugins-v1 format are preserved.

## Structure

- index.json: canonical plugin catalog.
- plugins/<plugin_id>/: one directory per original package, with its own README.md.
- docs/CATALOG_FORMAT.md: catalog contract and app integration guide.
- scripts/validate_catalog.py: metadata and package-path validator.
- .github/workflows/validate-catalog.yml: CI validation on pull requests and pushes.

## App integration

Fetch the specific catalog file at https://raw.githubusercontent.com/krishna3163/Dolphy-app-Plugins/main/index.json. Do not parse the GitHub repository root listing as the catalog. Each record provides its package path and HTTPS download URL. Keep IDs stable and tolerate unknown future fields.

## Add or update a plugin

1. Add the original package under its own plugins/<slug>/ directory.
2. Add one unique index.json entry with ID, name, version, author, English description, file, download_url and updated_at.
3. Preserve author attribution and upstream licensing. Do not modify third-party packages without permission.
4. Add a metadata-grounded README.md in that plugin folder.
5. Run python3 scripts/validate_catalog.py and include package, catalog and README changes together.

The catalog does not currently publish checksums, signatures, permissions, minimum Android versions or verified status. Do not invent these claims. Review third-party packages before installation and use device/network tools only where authorized. See NOTICE.md for attribution.
