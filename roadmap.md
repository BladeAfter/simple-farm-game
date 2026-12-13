# Requested fixes
- [ ] Store complete player profiles (name, photo, preferences) and game data in enabled Lovable Cloud.
- [ ] Replace generic ranch menus with individual animal interactions and isolated factories.
- [ ] Add independent animal cycles, configurable production times and species-specific feed.
- [ ] Add production queues, contextual controls, natural feeding movement and collection effects.
- [ ] Add authenticated Cloud saves and server-time validation; preserve legacy browser saves separately until their trusted migration source is confirmed.
- [ ] Verify rules, secured storage and desktop/mobile interaction flows.
- [x] Restore preview initialization and check the reported TypeScript error (the quoted property is absent; preview builds successfully).
- [x] Display grain on the chicken pen floor after feeding, as requested in the attachment.
- [x] Verify feeding tests, existing gameplay tests, desktop/mobile rendering and harvest-to-feed flow in the preview.

Verification limitation: the existing multiplayer integration test cannot start its server because the production `dist` files are absent; multiplayer was not changed by this request.