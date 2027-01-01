# Security and Authentication

## 1. Current security posture

Studio saves to browser storage. A separate Express service supports optional private PostgreSQL snapshots. See [ADR 0010](../architecture/adr/0010-private-backups.md) and the [recovery guide](../features/api-reference.md).

## 2. Authentication

Public pages and the health check require no login. Both backup operations require a host-issued bearer key. There are no browser sessions, password resets or team roles. The server looks up the key digest and scopes every snapshot operation to that account. Access to the local browser profile remains independent of the key.

## 3. Data protection

Projects, resource edits and restored copies persist in localStorage. JSON files and database rows contain plaintext project data. Use a private browser profile and protect downloaded copies. Never put keys in URLs, logs or project fields. Review hosting, database access and key distribution before enabling online saves.

## 4. Client-side controls

| Control | Implementation |
|---|---|
| External links | `rel="noreferrer"` on new-tab links |
| Clipboard | User-initiated; failure handled without false success |
| Dependencies | Small runtime surface (React, React DOM, React Router, Phosphor Icons) |
| Secrets | None committed |
| Configuration | Keep DATABASE_URL server-side |
| Rendering | No `dangerouslySetInnerHTML`, `innerHTML`, or dynamic HTML evaluation |
| User input | Validate snapshot shape and size on import and upload |

The app does not evaluate user-provided code or render untrusted HTML.

---

## 5. Third-party dependencies

### Runtime

| Package | Purpose |
|---|---|
| `react` | UI framework |
| `react-dom` | DOM renderer |
| `react-router-dom` | Routing |
| `@phosphor-icons/react` | Icons |

### Build and development

| Package | Purpose |
|---|---|
| `vite` | Dev server and bundler |
| `@vitejs/plugin-react` | JSX transform |

### External services

| Service | Data exposure |
|---|---|
| Vercel | Hosting and request metadata |
| GitHub | Public repository and outbound links |
| Google Docs | External documents; access controlled by Google |
| Google Fonts | Font request metadata |
| LinkedIn / personal site | Public contact links |

### Supply-chain practices

- `package-lock.json` is committed for reproducible installs.
- CI uses `npm install` with the lockfile.
- There is no automated dependency audit, Dependabot configuration, or SCA tool in the repository.
- Contributors should review dependency additions for necessity, maintenance, and licence.

---

## 6. Hosting and deployment

- Vercel serves static assets.
- `vercel.json` rewrites all paths to `index.html`.
- No server-side secrets or environment variables are configured in the repository.
- CI runs `npm install` and `npm run build`.
- Deployment is through Vercel's Git integration.

Recommended future hardening:

- enable dependency alerts and automated updates;
- pin CI actions to commit SHAs or trusted major versions;
- add security headers through the hosting configuration;
- add a Content Security Policy if third-party scripts are introduced;
- review external link handling and add `noopener` where relevant (note: modern browsers imply
  `noopener` for `target="_blank"`, but explicit attributes are clearer).

---

## 7. Threat considerations for future features

If Atria adds editors, persistence, and sharing, the threat model changes significantly.

| Future capability | Security requirement |
|---|---|
| User accounts | Secure authentication, session handling, password reset, MFA consideration |
| Stored design systems | Authorisation, ownership checks, tenant isolation |
| Team workspaces | Role-based permissions, invitations, audit logs |
| Component previews | Sandboxing and code execution isolation |
| User-generated content | Output encoding, XSS prevention, content security policy |
| Token exports | Validation, safe filenames, no secret leakage |
| File uploads | Type validation, size limits, malware scanning |
| API | Authentication, authorisation, rate limiting, input validation |
| Analytics | Consent, data minimisation, privacy policy |

Do not implement these without a dedicated design and security review.

---

## 8. Reporting a vulnerability

Follow [SECURITY.md](../../SECURITY.md). Do not open a public issue for security-sensitive reports.

---

## 9. Related documents

- [SECURITY.md](../../SECURITY.md)
- [System architecture](../architecture/system-architecture.md)
- [Data flow](../architecture/data-flow.md)
- [API reference](../features/api-reference.md)
- [ADR-0006: Static content and no persistence](../architecture/adr/0006-static-content-no-persistence.md)
- [Deployment](../deployment/build-and-deployment.md)
