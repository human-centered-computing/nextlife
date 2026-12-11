# NextLife · Default module startup and readiness

[English](WORKFLOW.md) · [Türkçe](WORKFLOW.tr.md) · [Module page](../README.md)

This supplements, not replaces, the existing human-benefit lifecycle and feedback diagrams. The current base-install guide lists NextID, NextLife, NextLog, NextRole, NextSupport, NextOrg and NextVoice. This is a documented install set, not a claim about which modules are currently running.

![Workflow stages and stop condition](../assets/workflow.en.svg)

## Algorithm

1. **Resolve the selected module revisions.** Read the deployment manifest and record reviewed source/image revisions. Institution settings and credentials remain in private configuration.
2. **Start identity and validate readiness.** Start NextID first for the shared sign-in capability; verify the initial setup and health before treating dependent sign-in as available.
3. **Start independent services.** Apply the documented individual module start commands; verify each with its own health and synthetic feature check. Do not infer health from a port alone.
4. **Separate menu entry from live state.** Use the authorized module/status catalog for navigation. Display planned, disabled, installed, healthy and unavailable states without treating them as equivalent.
5. **Test an isolated stop and restart.** Stop an optional module and verify unrelated routes; affected capabilities show a dependency state. Resume the module and check data retention.

## Stop conditions

Do not report a default module as ready just because there is an image, container or menu entry. If NextID is unavailable, a dependent authenticated capability must not silently bypass it. Never remove persistent data to simulate independence.

## Proposed acceptance checks

- Confirm the documented base module list for the exact checkout.
- Use synthetic data to check a ready module’s real operation, not only its container state.
- Stop one optional fixture module, verify unrelated routes, then restart and verify preserved data.

This documentation change is not evidence of a new runtime test or deployment.

## Sources and scope

- Reviewed `main` commit: `83366da2b730fe514fc4a2fc539c78af2a923a91`.
- [Base deployment](DEPLOYMENT.md)
- [NextMonitor](https://github.com/human-centered-computing/nextmonitor)
