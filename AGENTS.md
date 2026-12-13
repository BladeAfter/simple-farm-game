# Project rules
- Derive animal indicators and feed from each animal's saved production timestamps; migrate legacy egg and pen jobs once so existing products are not lost.
- Provide `build:dev` as the preview's Vite build entry point; keep the downloadable production packaging in `build`.
- Keep livestock and queue rules in plain TypeScript, and copy their dependencies into the edge function's `_shared` directory before deployment; verify source parity in tests to prevent divergent client/server rules.
- Use authenticated Cloud actions with server time and compare-and-swap saves; browsers cannot directly update farm inventories or animal records.
- Cache confirmed Cloud snapshots per user for offline viewing only; never replay inventory changes or import cached timestamps as authoritative state.
- Archive legacy browser saves separately from authoritative Cloud progress because browser inventories cannot prove their authenticity.
- Animal meshes have individual raycast targets, projected context controls and deterministic wandering; factories open only from their own 3D targets, never from animal menus.
- Expose dev-only `window.__game` snapshot, focusAnimal, focusIndustry and local `sim` hooks for repeatable preview verification; these must never bypass Cloud validation.