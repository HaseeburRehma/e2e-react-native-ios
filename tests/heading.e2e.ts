import { expect, test } from 'e2e';

// React Native's accessibilityRole="header" sets UIAccessibilityTraitHeader on iOS.
// On e2e 0.25.0 / agent-device 0.21.42 the iOS tree reads it as plain text, so this
// test is marked as an expected failure. See FINDINGS.md.
test('a React Native header is a heading on iOS', async ({ app, screen }) => {
  test.fail(true, 'iOS header trait is not mapped to the heading role yet (FINDINGS.md #1)');
  await app.open();
  await expect(screen.getByRole('heading', 'Probe')).toBeVisible({ timeout: 3000 });
});
