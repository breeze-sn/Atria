# ADR 0010 ? Private Studio snapshots

Proposed for issue #84. Revises ADR 0006 for Studio only.

Local saving remains the default. Explicit versioned snapshots avoid background transfers, sync conflicts and a mandatory sign-in. File transfers work without a server. Host-provisioned random keys let small deployments control account creation without handling passwords. Each key grants access to one account. Snapshot ownership never comes from uploaded JSON.

The trade-offs are manual transfers, operator-managed recovery, and growing database storage. Restores append independent copies to avoid overwriting local work. Before rollout, review key rotation, TLS, quotas, retention and logging with the host. Public sharing needs its own read-only authorization design.
