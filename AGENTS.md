# Commit conventions

Write all commit subjects, bodies, pull request titles and merge messages in English.
Use a concise imperative subject with exactly one of these prefixes and a space:

- `feat:` for new functionality
- `fix:` for bug fixes
- `design:` for UI and visual changes
- `refactor:` for internal restructuring
- `docs:` for documentation
- `test:` for tests
- `chore:` for maintenance
- `chore(release):` for releases

Example: `fix: keep team names readable on tablets`.
Explain the reason for non-obvious changes in the body. Review the English
wording manually. Use a compliant title when squashing, merging or reverting.

Preserve real human authorship. Never add AI co-author or generated-by trailers.
For Christian's own commits use Christian Hieronymus Dierks
<31669935+cdierks@users.noreply.github.com>. Check the local Git identity before
committing on his behalf. Never assign his identity to another contributor.

Run `node scripts/check-commits.cjs HEAD` to check the latest commit.
On a new clone, install the local check by copying `scripts/commit-msg` to
the active Git hooks directory and making it executable. Preserve existing hooks.
