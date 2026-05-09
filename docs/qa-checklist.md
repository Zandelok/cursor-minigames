# QA Checklist

## Build and Tests

- [ ] `npm run build`
- [ ] `npm run test`
- [ ] `npm run wasm:build`

## Lifecycle Behavior

- [ ] Hooks mode works immediately after editor startup (no manual `openPanel` bootstrap required).
- [ ] Panel auto-opens when activity changes to `running` and `autoOpenOnAgentRun=true`.
- [ ] `onAgentFinish=pause` keeps panel open and displays finished overlay.
- [ ] `onAgentFinish=close` closes panel when not pinned.
- [ ] Manual state commands work when `lifecycleSource=manual`.

## Gameplay

- [ ] Snake starts after selecting `snake`.
- [ ] Arrow/WASD controls update direction.
- [ ] Score updates when food is consumed.
- [ ] Game-over state pauses gameplay and shows overlay.

## Panel and Performance

- [ ] Hiding panel pauses updates.
- [ ] Reopening panel resumes loop only when lifecycle is `running`; otherwise it stays paused with the correct overlay.
- [ ] Reopening panel does not create duplicate instances.
- [ ] Repeated open/close cycles do not accumulate listeners.

## Security

- [ ] Webview uses CSP with nonce-based script policy.
- [ ] No remote scripts are loaded.
- [ ] `localResourceRoots` is scoped to extension and webview assets.

