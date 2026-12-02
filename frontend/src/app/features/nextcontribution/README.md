# Native NextContribution module

This page uses the same NextLife shell, NextID AuthService, token interceptor, institution branding,
sidebar/topbar and four-language selector as NextLog. It makes authenticated requests to
`/api/nextcontribution/`, proxied to the independent source registry. Existing SSO and token refresh
are reused; no second token store, embedded login iframe or user-supplied actor identity is added.
The NextLife client needs `nextcontribution-api` as an audience. Exact signed realm permissions
control view/create/update/review operations. Counters describe declared segments, never person scores.

Native list/detail/new declaration, human/AI segments, effort/output/benefit, evidence references,
review, correction/appeal, ledger receipt/integrity visibility and JSON export are implemented.
Project-level privacy and independently verified chain proofs remain outside this local candidate.

Three regressions cover verified-subject payload binding and stable retries, exact permission and
AI-authorship boundaries, and the separation of chain commitment from attribution verification.
