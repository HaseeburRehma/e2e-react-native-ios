import { expect, test } from 'e2e';

test('fill ascii', async ({ app, screen }) => {
  await app.open();
  await screen.getByRole('textbox', 'Name').fill('Ada');
  await expect(screen.getByTestId('name-echo')).toHaveText('Hello Ada');
});

test('fill german umlauts', async ({ app, screen }) => {
  await app.open();
  await screen.getByRole('textbox', 'Name').fill('Jürgen Größe');
  await expect(screen.getByTestId('name-echo')).toHaveText('Hello Jürgen Größe');
});

test('pressSequentially german umlauts', async ({ app, screen }) => {
  await app.open();
  await screen.getByRole('textbox', 'Name').pressSequentially('Müller');
  await expect(screen.getByTestId('name-echo')).toHaveText('Hello Müller');
});

test('fill then clear', async ({ app, screen }) => {
  await app.open();
  await screen.getByRole('textbox', 'Name').fill('Ada');
  await screen.getByRole('textbox', 'Name').clear();
  await expect(screen.getByTestId('name-echo')).toHaveText('Hello nobody');
});

test('fill replaces existing text', async ({ app, screen }) => {
  await app.open();
  await screen.getByRole('textbox', 'Name').fill('Ada');
  await screen.getByRole('textbox', 'Name').fill('Bob');
  await expect(screen.getByTestId('name-echo')).toHaveText('Hello Bob');
});

test('secure field', async ({ app, screen }) => {
  await app.open();
  await screen.getByRole('textbox', 'Password').fill('hunter22');
  await expect(screen.getByTestId('secret-len')).toHaveText('Password length 8');
});

test('multiline with newline', async ({ app, screen }) => {
  await app.open();
  await screen.getByTestId('notes-input').fill('line one\nline two');
  await expect(screen.getByTestId('notes-echo')).toContainText('line two');
});

test('switch check and toBeChecked', async ({ app, screen }) => {
  await app.open();
  const sw = screen.getByRole('switch', 'Push notifications');
  await expect(sw).not.toBeChecked();
  await sw.check();
  await expect(screen.getByTestId('push-state')).toHaveText('Push is on');
  await expect(sw).toBeChecked();
  await sw.uncheck();
  await expect(screen.getByTestId('push-state')).toHaveText('Push is off');
});

test('pressable checkbox and disabled button', async ({ app, screen }) => {
  await app.open();
  await expect(screen.getByRole('button', 'Submit')).toBeDisabled();
  const cb = screen.getByRole('checkbox', 'Accept terms');
  await cb.check();
  await expect(cb).toBeChecked();
  await expect(screen.getByRole('button', 'Submit')).toBeEnabled();
  await cb.uncheck();
  await expect(cb).not.toBeChecked();
});

test('count button double tap', async ({ app, screen }) => {
  await app.open();
  await screen.getByRole('button', 'Count 0').tap({ count: 2 });
  await expect(screen.getByRole('button', 'Count 2')).toBeVisible();
});

test('modal dialog', async ({ app, screen }) => {
  await app.open();
  await screen.getByRole('button', 'Open dialog').tap();
  await expect(screen.getByText('Delete account?')).toBeVisible();
  await screen.getByRole('button', 'Delete').tap();
  await expect(screen.getByText('Delete account?')).not.toBeVisible();
});
