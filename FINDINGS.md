# Findings: e2e on a React Native app on the iOS simulator

**Setup:** e2e 0.25.0, @e2e-dev/mobile 0.12.9, agent-device 0.21.42. Expo SDK 54 (React Native 0.81.5, New Architecture), Release build. iPhone 17 simulator on iOS 26.5, Xcode 26.6, macOS. Deterministic tests only (no model).

## 1. A React Native header is never a `heading` on iOS (deterministic)

**What happens**
- `<Text accessibilityRole="header">Probe</Text>` sets `UIAccessibilityTraitHeader` on iOS.
- e2e's tree shows it as plain text (`text "Probe"`), so `getByRole('heading', 'Probe')` matches nothing.
- The same markup is a heading on Android. The mobile engine maps Android's heading flag through `describedRole` in `packages/mobile/src/nodes.ts`.
- The iOS row of the roles table in `docs/reference/mobile.mdx` lists the element types `Heading` and `Header`. XCTest does not report those types for a UIKit, React Native or SwiftUI header; it reports `StaticText` with the header trait. So on iOS the row never matches in practice.

**Why**
- **agent-device:** the simulator snapshot bridge (`packages/platform-apple/src/snapshot-source/tree.ts`) already reads `XC_kAXXCAttributeTraits`. It decodes not-enabled, selected, keyboard focus, tab button and the text-entry traits, but not `UIAccessibilityTraitHeader` (bit 16). Its Revyl provider does map a `Header` trait to `heading: true` (`packages/capture-kit/src/ios-ax-tree.ts`).
- **e2e:** React Native reports each `Text` twice on iOS: the paragraph view and an inner accessibility element with the same label. Both carry the trait. e2e keeps only the innermost of such echoes for `text` and `label` queries (`ECHOED_QUERY_KINDS` in `packages/mobile/src/locate.ts`), but not for `role` queries. So once the trait is read, `getByRole('heading', 'Probe')` matches 2 nodes.

**Checked locally**
- I patched the installed packages:
  - **agent-device (7-line diff):** set `heading: true` when bit 16 is set.
  - **@e2e-dev/mobile (21-line diff):** for a role query, drop a match that contains another match with the same role and name.
- With both patches, `tests/heading.e2e.ts` passes and the other 11 tests still pass.
- On stock packages the heading test fails, so it is marked `test.fail`.
- Open question for the maintainers: the XCTest runner path has no public trait accessor. Should the bridge publish `heading` on its own, or must both paths match?

## 2. The first tap after launch is sometimes dropped (intermittent)

**What happens**
- The tap reports success but the app never receives it. e2e's trace shows `screen: unchanged` after the tap, and the next assertion fails.
- I saw it on a React Native `Switch`, on a `Button` that opens a `Modal`, and on a row button. Only the first tap after `app.open` was affected.

**Measurements**

| How the first press was sent | Landed |
|---|---|
| agent-device CLI, selector or ref (`press 'role=switch'`, `press @eN`), first press after relaunch | 9 of 19 |
| agent-device CLI, coordinates (`press 345 388`), first press after relaunch | 11 of 12 |
| Second and later presses, any route | all |
| e2e `tap()` on `Count 0` as the first action, 20 fresh launches | 20 of 20 |

**What I can't explain:** why a `Button` never dropped while the switch and the dialog button sometimes did.

**Related:** this looks like callstack/agent-device#4412 ("iOS: first coordinate click after a fresh simulator boot is sometimes dropped"). That investigation was inconclusive on iOS 27.0. These runs are iOS 26.5, without a fresh boot (app relaunch only), on agent-device 0.21.42.

**Workaround in a test:** none needed, because the tests here pass on most runs. A test that must not flake can assert the new state after the first tap and tap again if it didn't change.

## 3. What worked as documented
- **`fill` and `pressSequentially`** with German umlauts (`Jürgen Größe`, `Müller`), replacing text and `clear`.
- **Secure field:** `secureTextEntry` filled correctly, and its content was blacked out in the failure screenshots.
- **Multiline `TextInput`** with `\n`.
- **`Pressable` checkbox** with `accessibilityRole="checkbox"` and `accessibilityState.checked`: `check`, `uncheck` and `toBeChecked`.
- **`Switch`** with `check`, `uncheck` and `toBeChecked` (apart from #2).
- **Buttons:** `toBeDisabled` and `toBeEnabled` on a `Button`, and `tap({ count: 2 })`.
- **Dialog:** a transparent `Modal` opened and closed.

## Notes on writing tests for React Native on iOS
- **Labels:** a `<Text>Name</Text>` above an input with `accessibilityLabel="Name"` makes `getByLabel('Name')` ambiguous. `getByRole('textbox', 'Name')` is exact.
- **Scrolling:** `scrollIntoView` is not declared on mobile (documented). Off-screen nodes are not in the tree.
