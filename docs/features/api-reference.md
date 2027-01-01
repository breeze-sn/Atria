# Studio backup and API reference

## Move a workspace

Open Studio ? Projects ? Back up or restore Studio projects. Download JSON first and keep the file private. Studio includes the open draft and all local Studio projects, including component positions and project tokens. Older single-project browser data opens as the first project. The original legacy keys remain untouched. Standalone Foundations and Tokens libraries stay local.

On another device, import the file or enter the same host-issued key and choose Load latest backup. Check the project count, then select Restore as copies. Studio allocates fresh project IDs, numbers duplicate names and opens the recovered active project. Repeating a restore adds another set of copies. Local saves and deletions never update the server automatically.

Save online creates a private snapshot. The latest successful upload wins across devices. Older snapshots remain in PostgreSQL for operator recovery. Version browsing, self-service accounts, automatic sync and teams are future work. A later read-only sharing phase should use separate, expiring, revocable links to selected snapshots. Never share an account key.

## Configure a host

Use a dedicated PostgreSQL database. Set DATABASE_URL in the server and Prisma CLI environments. Set ATRIA_API_ORIGIN to the trusted Express origin (for example http://127.0.0.1:4000) in the Next.js environment before starting or building. Keep PORT=4000 specific to Express. From the repository root run:

~~~sh
npx prisma generate
npx prisma migrate deploy
node server/create-account.js
npm run dev:server
~~~

Run npm run dev separately. Provision once per user in a private terminal and deliver the printed random key securely. The server stores only its SHA-256 digest. Possession grants all read and append rights for that one account. The app keeps the key in dialog memory until close. A lost key cannot be retrieved. Ask the operator to verify ownership and rotate the digest or use a JSON copy with a fresh account. Deleting the account cascades to its backups.

Use HTTPS, restrict direct backend access, redact authorization headers and payloads, and enforce rate, storage and retention limits at deployment. Snapshots are readable by database administrators. Review these controls before public deployment.

## Express endpoints

GET /api/health is public and checks server availability only. Both routes below require Authorization with a Bearer key. The server derives ownership from that key and disables response caching.

| Request | Result |
| --- | --- |
| POST /api/backups | Accepts a version 1 JSON object with activeId and projects. Returns 201 and snapshot ID. |
| GET /api/backups | Returns the caller's latest version 1 workspace or 404 if empty. |

Invalid keys return 401. Invalid structure or versions return 400. The limit is 500 projects and 1 MiB (413 for oversized requests). Keep the original file and check component fields and color values before retrying. Database outages return 503. After a timeout check the latest backup before uploading again. If browser storage is blocked or full, enable storage or free space and retry. Failed restores leave existing projects in place. When the service is disabled, use JSON transfer.
