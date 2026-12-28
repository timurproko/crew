## Why

Herdr's Models page needs a supported way to display and edit Crew's policy without reading private configuration files. Start Crew also needs to honor the saved next-start policy without changing the running coordinator or workers.

## What Changes

- Expose the v1 JSON dispatch contract for discovery, read, catalog, preview, apply and restore.
- Add coordinator inspection, next-start planning and interactive launch with explicit new or resume intent.
- Keep alternate accounts and providers opt-in. No Herdr changes, live swaps, automatic resume or silent restart.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `worker-dispatch`: expose model policy to local clients and use the separate coordinator policy at interactive launch.

## Impact

Crew CLI, model-policy docs and targeted fake-agent/Core coverage on Windows (including backup ACLs). The existing dispatch file and transaction remain authoritative.
