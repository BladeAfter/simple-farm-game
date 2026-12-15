# Requested fixes
- [x] Store complete player profiles (name, photo, preferences) and game data in enabled Lovable Cloud.
- [x] Replace generic ranch menus with individual animal interactions and isolated factories.
- [x] Add independent animal cycles, configurable production times and species-specific feed.
- [x] Add production queues, contextual controls, natural feeding movement and collection effects.
- [x] Add authenticated Cloud saves and server-time validation, retaining legacy browser saves as separate downloadable archives.
- [x] Verify rules, secured storage and desktop/mobile interaction flows (32 tests; authenticated name/photo reload, animal feeding and milk collection/reload, industrial enqueue/collect, offline inventory protection, server rejection of early collection and client timestamps).
- [ ] Incorporate archived browser inventory into authoritative Cloud progress: blocked on a trusted server copy or a verification policy from the owner; unverified browser inventory must not become spendable server stock.
- [x] Restore preview initialization and check the reported TypeScript error (the quoted property is absent; preview builds successfully).
- [x] Display grain on the chicken pen floor after feeding, as requested in the attachment.
- [x] Verify feeding tests, existing gameplay tests, desktop/mobile rendering and harvest-to-feed flow in the preview.
- [x] Install TON Connect UI SDK 2.3.1 as requested in the latest attachment.

Verification limitations: the legacy multiplayer integration test requires production `dist` files, which are absent; the current Cloud workflow is per-player. Real-device GPU performance, sound and Telegram touch feel cannot be assessed in the software-rendered sandbox.