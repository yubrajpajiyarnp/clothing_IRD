# Release notes archive

Last reviewed: 2026-12-09.

The admin Release Notes page (`/admin/release-notes`) shows releases from a
database archive. `release.md` in the project root is where new releases are
written. The archive never depends on what the file contains today.

## Writing a release

`release.md` uses the Keep a Changelog format with semantic versions:

```markdown
## [1.2.0] - 2026-12-20 - Optional title
Optional one-line summary.
Status: production

### Added
- One user-facing change per bullet.
```

- Sections: Added, Changed, Fixed, Deprecated, Removed, Security.
- `Status: production` marks a confirmed production deployment. Without it,
  the release shows as "Verified in development".
- Work in progress goes under `## [Unreleased]`, which is never imported.
- Inline `**bold**`, `` `code` ``, `*italics*` and `https` links render. Any HTML
  is shown as plain text, never run.

A release is **not imported** if its version is not `x.y.z`, its date is invalid
or in the future, it has an unknown section or a non-bullet line, it lists no
changes, or its version is repeated. The other releases in the file still
import. Problems are logged (`release_notes_source`) and listed at the top of
the page for admins.

## Import

`lib/release-notes/archive.js` (`syncReleaseArchive`) runs:

- when `server.js` starts (production and cPanel), without blocking startup;
- on the Release Notes API, whenever `release.md` or the legacy JSON has
  changed (checked by file time and size, so the file is not re-parsed on
  every request).

Each import is one transaction, with a PostgreSQL advisory lock. It is
idempotent:

- **New version:** archived as revision 1.
- **Same content:** nothing happens. The checksum covers the content, so
  whitespace-only edits do not count as changes.
- **Changed content:** the next revision is added to `release_note_revisions`,
  and `release_notes` moves to it. Earlier revisions stay and are shown under
  the release.
- **Removed from the file, or file missing, empty or invalid:** nothing is
  deleted. The page keeps showing the archive.
- **Database error:** nothing is committed. The next request or restart retries.

`data/release-notes.json` holds the releases from before `release.md`, with
their original dates and wording and no version numbers. It is imported the
same way (`source = 'legacy_json'`, "improved" shown as Changed). Do not add
new entries to it.

## Storage and operations

- **Tables:** `release_notes` (one row per release, unique `release_key` =
  version) and `release_note_revisions` (unique `release_key` + `revision`).
- **PostgreSQL:** migration `016_release_notes.sql`. Until it is run, the page
  reads the files directly and says the archive is not set up.
- **SQLite:** `ensureReleaseNotesSchema`.
- **Backups:** the tables live in the main database, so the normal database
  backup and restore covers them.
- **Deploying:** `release.md` must ship with the application files.
- **Before removing or replacing** a release in `release.md`, open Release
  Notes and confirm it is shown there, which means it has been imported.
- **Unread dot:** the sidebar "New" dot compares the latest release key with
  the one this admin last opened, stored per browser.

Tests: `tests/unit/release-notes.test.js`.
