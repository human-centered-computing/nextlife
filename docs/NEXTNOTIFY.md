# NextNotify shared-shell integration

The existing notification panel and header bell use one NextNotify API. `/nextnotify` replaces the placeholder with history/filter/detail/preferences. Clicking a preview does not clear unread. Source links resolve to `/nextsupport?ticket=...&notification=...`; the support page requests the exact authorized ticket and acknowledges only if that response supplies a source-signed receipt. Errors leave the notification unread. It never closes the support ticket.

NextNotify service and NextSupport source bridge/worker must deploy together with this shell. Add `NEXTNOTIFY_API_URL` to all shared-shell nginx deployments; use the Docker service name on a shared network or the institution gateway. Existing NextConfig owns runtime endpoints, catalog, credentials and the reviewed deployment topology. Users require `nextnotify.view` on their signed realm role list, with tenant/audience mappings recognized by the backend.

EN/TR/DE/AR interface, RTL, shared color tokens, keyboard focus/close and live badge; authenticated API owns all state. Polling every 15 seconds and window focus synchronize sessions. An unavailable service shows an error/unknown badge rather than a false zero. Notification history is paginated; opening the drawer or detail preview never acknowledges receipt. Separate dismissal retains history. External channels and digest/quiet-hours controls are not represented as available.

The evaluation/help link goes to NextSupport with `module=nextnotify&kind=software-evaluation`. The existing catalog validates the module, preserves existing drafts and allows voluntary submission/cancellation. NextResult owns later outcome evaluation; no ratings, personal ranking or empirical-benefit claim is added here.

Validation: Angular strict compiler (`ngc -p tsconfig.app.json`); full Angular bundler aborted with exit 134 under the local execution sandbox. Source-service database/NextID, screen-reader and deployed end-to-end checks remain release verification. NextCode's separate shell is unchanged.
