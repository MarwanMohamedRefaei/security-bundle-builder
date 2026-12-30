/**
 * Integration tests. They drive the whole page as a shopper would and check
 * what is on screen, so internals can change without breaking them.
 */
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { catalog } from '@/data/catalog';
import { App } from './App';

/** The review panel. */
const review = () => screen.getByRole('region', { name: 'Your security system' });
/** A product card in the builder. */
const card = (name: string) => screen.getByRole('article', { name });
/** The number shown by the stepper with this label, within a card or the review panel. */
const quantity = (scope: HTMLElement, label: string) =>
  within(within(scope).getByRole('group', { name: `Quantity of ${label}` })).getByRole('status')
    .textContent;
/** Clicks a button by its accessible name, within a card or the review panel. */
const click = (scope: HTMLElement, name: string) =>
  userEvent.click(within(scope).getByRole('button', { name }));

beforeEach(() => {
  localStorage.clear();
  // jsdom does not implement scrolling.
  Element.prototype.scrollIntoView = vi.fn();
  render(<App catalog={catalog} />);
});
afterEach(cleanup);

test('loads with the totals shown in the design', () => {
  const text = review().textContent;
  for (const value of ['$187.89', '$238.81', '$50.92', '$19.19/mo', '$47.98', '$57.98'])
    expect(text).toContain(value);
  const header = screen.getByRole('button', { name: /Choose your cameras 2 selected/ });
  expect(header.getAttribute('aria-expanded')).toBe('true');
});

test('tracks each color separately and lists each one in the review', async () => {
  const v4 = card('Wyze Cam v4');
  await userEvent.click(within(v4).getByRole('radio', { name: 'Black' }));
  expect(quantity(v4, 'Wyze Cam v4, Black')).toBe('0');
  expect(quantity(review(), 'Wyze Cam v4')).toBe('1');

  await click(v4, 'Add one Wyze Cam v4, Black');
  expect(quantity(review(), 'Wyze Cam v4, White')).toBe('1');
  expect(quantity(review(), 'Wyze Cam v4, Black')).toBe('1');
  expect(screen.getByRole('button', { name: /Choose your cameras 2 selected/ })).toBeTruthy();

  await userEvent.click(within(v4).getByRole('radio', { name: 'White' }));
  expect(quantity(v4, 'Wyze Cam v4, White')).toBe('1');
});

test('keeps card and review steppers in sync and updates the total', async () => {
  await click(review(), 'Remove one Wyze Cam v4');
  expect(quantity(card('Wyze Cam v4'), 'Wyze Cam v4, White')).toBe('0');
  expect(within(review()).queryByText('Wyze Cam v4')).toBeNull();
  expect(review().textContent).toContain('$159.91');

  await click(card('Wyze Duo Cam Doorbell'), 'Add one Wyze Duo Cam Doorbell');
  expect(quantity(review(), 'Wyze Duo Cam Doorbell')).toBe('1');
  expect(review().textContent).toContain('$229.89');
});

test('explains why the required hub cannot be changed', async () => {
  const name = /one Wyze Sense Hub \(Required\)/;
  const buttons = within(review()).getAllByRole('button', { name });
  expect(buttons).toHaveLength(2);
  for (const button of buttons) {
    expect(button.getAttribute('aria-disabled')).toBe('true');
    const reason = document.getElementById(button.getAttribute('aria-describedby')!);
    expect(reason?.textContent).toContain('Your sensors need the hub');
    await userEvent.click(button);
    expect(quantity(review(), 'Wyze Sense Hub (Required)')).toBe('1');
  }
});

test('the next button opens the following step', async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Next: Choose your plan' }));
  expect(document.activeElement?.id).toBe('step-plan');
  expect(document.activeElement?.getAttribute('aria-expanded')).toBe('true');
  await click(card('Cam Unlimited'), 'Remove Cam Unlimited');
  expect(review().textContent).not.toContain('Unlimited');
});

test('restores a saved system, but not unsaved changes', async () => {
  const v4 = card('Wyze Cam v4');
  await userEvent.click(within(v4).getByRole('radio', { name: 'Grey' }));
  await click(v4, 'Add one Wyze Cam v4, Grey');
  await click(review(), 'Save my system for later');
  expect(review().textContent).toContain('Your system is saved');
  await click(v4, 'Add one Wyze Cam v4, Grey');

  cleanup();
  render(<App catalog={catalog} />);
  expect(within(card('Wyze Cam v4')).getByRole('radio', { name: 'Grey' })).toHaveProperty(
    'checked',
    true,
  );
  expect(quantity(card('Wyze Cam v4'), 'Wyze Cam v4, Grey')).toBe('1');
  expect(quantity(review(), 'Wyze Cam v4, White')).toBe('1');
});

test('ignores corrupt or outdated saved data', () => {
  for (const stored of [
    '{oops',
    'null',
    JSON.stringify({
      version: 1,
      state: { quantities: { gone: { x: 3 }, 'cam-v4': { white: -4, black: 'a' } } },
    }),
  ]) {
    cleanup();
    localStorage.setItem('bundle-builder:system', stored);
    render(<App catalog={catalog} />);
    expect(quantity(review(), 'Wyze Sense Hub (Required)')).toBe('1');
  }
});
