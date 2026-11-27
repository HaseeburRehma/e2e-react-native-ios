# e2e on React Native (iOS)

**What this is**
- A small Expo app and 12 deterministic [e2e](https://e2e.com) tests for the React Native controls most apps use:
  - text inputs with German umlauts
  - a password field and a multiline input
  - a `Switch` and a `Pressable` checkbox
  - disabled buttons, a double tap, and a `Modal` dialog
- **[FINDINGS.md](FINDINGS.md)** has what I found running it on the iOS simulator. React Native headers are never a `heading` on iOS, and I traced the cause and tested a fix locally.

## Run
**Requirements**
- Node 22.22.3+ or 24.8+
- Xcode with an iOS simulator runtime
- One booted simulator

**Install and build:**
```bash
npm install
npx expo run:ios --configuration Release --no-bundler
```

**Check the setup and run the tests:**
```bash
npx e2e doctor --target ios
npx e2e run --target ios
```

**Results:** each test's trace is in `.e2e/results/<test>/trace.md`. No model or API key is needed.

## Tested with
- e2e 0.25.0, @e2e-dev/mobile 0.12.9, agent-device 0.21.42
- Expo SDK 54 (React Native 0.81.5)
- iPhone 17 simulator on iOS 26.5, Xcode 26.6

Result: 12 of 12 pass. The heading test is marked `test.fail` until the gap in FINDINGS.md #1 is fixed.

## Files
| File | What it is |
|---|---|
| `App.tsx` | The screen under test |
| `tests/probe.e2e.ts` | 11 locator tests |
| `tests/heading.e2e.ts` | The heading gap, as an expected failure |
| `e2e.config.ts` | One iOS target with bundle id `dev.probe.e2e` |
