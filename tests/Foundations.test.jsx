import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App.jsx';

const KEY = 'atria:foundation-resource:colour:warm-earth';
const writeText = vi.fn();

function open(path) {
  window.history.replaceState({}, '', path);
  return render(<App />);
}

async function copySelectedWarmEarth() {
  fireEvent.click(await screen.findByLabelText('Select Warm Earth'));
  fireEvent.click(screen.getByRole('button', { name: /copy selected css \(1\)/i }));
  return writeText.mock.calls.at(-1)[0];
}

describe('Foundations library copy', () => {
  beforeEach(() => {
    localStorage.clear();
    writeText.mockClear();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  });
  afterEach(cleanup);

  it('copies the values saved on the detail page', async () => {
    open('/explore/foundations/colour/warm-earth');
    const swatch = await screen.findByLabelText('Cocoa colour');
    fireEvent.change(swatch, { target: { value: '#ff0000' } });
    fireEvent.click(screen.getByRole('button', { name: /all foundations/i }));

    const css = await copySelectedWarmEarth();
    expect(css).toContain('--color-cocoa: #ff0000;');
    expect(css).not.toContain('#49352D');
    expect(screen.getByTitle('Cocoa').style.background).toBe('rgb(255, 0, 0)');
  });

  it('copies the preset when nothing usable is saved', async () => {
    localStorage.setItem(KEY, '{not json');
    open('/explore/foundations');
    expect(await copySelectedWarmEarth()).toContain('--color-cocoa: #49352D;');
  });
});
