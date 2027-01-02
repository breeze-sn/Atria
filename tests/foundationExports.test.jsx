import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import Foundations from '../src/views/Foundations.jsx';
import { ThemeProvider } from '../src/context/ThemeContext.jsx';

const storageKey = 'atria:foundation-resource:typography:modern-sans';
const paletteKey = 'atria:foundation-resource:colour:neutral';

function openResource(resource = 'typography/modern-sans') {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/explore/foundations/' + resource]}>
        <Routes>
          <Route path="/explore/foundations/:categoryId/:resourceId" element={<Foundations />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

function openLibrary() {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/explore/foundations']}>
        <Routes>
          <Route path="/explore/foundations" element={<Foundations />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

beforeEach(() => localStorage.clear());

it('keeps invalid drafts out of CSS, JSON and storage while allowing correction and reset', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', Object.create(navigator, { clipboard: { value: { writeText } } }));
  try {
    const { container } = openResource();
    const [size] = screen.getAllByRole('spinbutton', { name: 'Size' });
    const [weight] = screen.getAllByRole('spinbutton', { name: 'Weight' });
    const css = container.querySelector('pre');

    fireEvent.change(size, { target: { value: '52' } });
    fireEvent.change(weight, { target: { value: '700' } });
    fireEvent.change(size, { target: { value: '' } });
    expect(size).toHaveAccessibleDescription('Enter a whole size from 8 to 96 px.');
    fireEvent.change(size, { target: { value: '500' } });
    fireEvent.change(weight, { target: { value: '550' } });
    expect(weight).toHaveAccessibleDescription('Enter a weight from 100 to 900 in steps of 100.');
    expect(css.textContent).toContain('--font-display: 52px;');
    expect(css.textContent).toContain('--font-weight-display: 700;');
    expect(JSON.parse(localStorage.getItem(storageKey))[0]).toMatchObject({ size: 52, weight: 700 });

    fireEvent.click(screen.getByRole('button', { name: 'Copy JSON' }));
    await screen.findByRole('button', { name: 'Copied' });
    expect(JSON.parse(writeText.mock.lastCall[0])[0]).toMatchObject({ size: 52, weight: 700 });

    fireEvent.change(size, { target: { value: '96' } });
    expect(size).toHaveAttribute('aria-invalid', 'false');
    expect(css.textContent).toContain('--font-display: 96px;');
    fireEvent.click(screen.getByRole('button', { name: 'Reset this resource' }));
    expect(weight).toHaveAttribute('aria-invalid', 'false');
    expect(weight).toHaveValue(600);
    expect(size).toHaveValue(40);
  } finally {
    vi.unstubAllGlobals();
  }
});

it('recovers previously saved invalid numbers and retains valid custom values', () => {
  localStorage.setItem(storageKey, JSON.stringify([
    { name: 'Display', size: 0, weight: 0, lineHeight: 1.1 },
    { name: 'Heading', size: 47, weight: 800, lineHeight: 1.2 },
  ]));
  const { container } = openResource();
  const css = container.querySelector('pre').textContent;
  expect(css).toContain('--font-display: 40px;');
  expect(css).toContain('--font-weight-display: 600;');
  expect(css).toContain('--font-heading: 47px;');
  expect(css).toContain('--font-weight-heading: 800;');
});

it('exports distinct palette variables and retains unrelated colours when a row is removed', () => {
  const saved = [
    { name: 'Ink', value: '#111111' },
    { name: 'Ink!', value: '#222222' },
    { name: 'Ink', value: '#333333' },
    { name: 'Ink-2', value: '#444444' },
    { name: '', value: '#555555' },
    { name: '青', value: '#666666' },
  ];
  localStorage.setItem(paletteKey, JSON.stringify([...saved, null]));
  const { container, unmount } = openResource('colour/neutral');
  const css = container.querySelector('pre');
  expect(css.textContent).toContain('--color-ink: #111111;');
  expect(css.textContent).toContain('--color-ink-: #222222;');
  expect(css.textContent).toContain('--color-ink-3: #333333;');
  expect(css.textContent).toContain('--color-ink-2: #444444;');
  expect(css.textContent).toContain('--color-unnamed: #555555;');
  expect(css.textContent).toContain('--color-unnamed-2: #666666;');

  const add = screen.getByRole('button', { name: 'Add colour' });
  fireEvent.click(add);
  fireEvent.click(add);
  expect(css.textContent).toContain('--color-new-colour: #A0A0A0;');
  expect(css.textContent).toContain('--color-new-colour-2: #A0A0A0;');

  fireEvent.click(screen.getByRole('button', { name: 'Remove Ink (colour 3)' }));
  expect(add).toHaveFocus();
  expect(css.textContent).not.toContain('#333333');
  expect(JSON.parse(localStorage.getItem(paletteKey)).slice(0, 5)).toEqual(saved.filter((_, index) => index !== 2));
  unmount();

  const reopened = openResource('colour/neutral').container.querySelector('pre').textContent;
  expect(reopened).not.toContain('#333333');
  expect(reopened).toContain('--color-ink-2: #444444;');
  expect(reopened).toContain('--color-new-colour-2: #A0A0A0;');
});

it('copies collision-safe colour CSS from the library that matches the detail export', () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', Object.create(navigator, { clipboard: { value: { writeText } } }));
  try {
    const saved = [
      { name: 'Ink', value: '#111111' },
      { name: 'Ink!', value: '#222222' },
      { name: 'Ink', value: '#333333' },
      { name: 'Ink-2', value: '#444444' },
      { name: '', value: '#555555' },
      { name: '青', value: '#666666' },
      { name: 'Broken', value: 'invalid' },
    ];
    localStorage.setItem(paletteKey, JSON.stringify([...saved, null]));

    const detail = openResource('colour/neutral');
    const detailCss = detail.container.querySelector('pre').textContent;
    detail.unmount();

    openLibrary();
    fireEvent.click(screen.getByLabelText('Select Neutral & Minimal'));
    fireEvent.click(screen.getByRole('button', { name: 'Copy selected CSS (1)' }));

    const copied = writeText.mock.lastCall[0];
    expect(copied).toContain('/* Neutral & Minimal */\n' + detailCss);
    expect(copied).toContain('--color-ink: #111111;');
    expect(copied).toContain('--color-ink-: #222222;');
    expect(copied).toContain('--color-ink-3: #333333;');
    expect(copied).toContain('--color-ink-2: #444444;');
    expect(copied).toContain('--color-unnamed: #555555;');
    expect(copied).toContain('--color-unnamed-2: #666666;');
    expect(copied).not.toContain('invalid');
  } finally {
    vi.unstubAllGlobals();
  }
});

it('copies validated typography CSS from the library that matches the detail export', () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', Object.create(navigator, { clipboard: { value: { writeText } } }));
  try {
    localStorage.setItem(storageKey, JSON.stringify([
      { name: 'Display', size: 0, weight: 0, lineHeight: 1.1 },
      { name: 'Heading', size: 47, weight: 800, lineHeight: 1.2 },
    ]));

    const detail = openResource();
    const detailCss = detail.container.querySelector('pre').textContent;
    detail.unmount();

    openLibrary();
    fireEvent.click(screen.getByLabelText('Select Modern Sans'));
    fireEvent.click(screen.getByRole('button', { name: 'Copy selected CSS (1)' }));

    const copied = writeText.mock.lastCall[0];
    expect(copied).toContain('/* Modern Sans */\n' + detailCss);
    expect(copied).toContain('--font-display: 40px;');
    expect(copied).toContain('--font-weight-display: 600;');
    expect(copied).toContain('--font-heading: 47px;');
    expect(copied).toContain('--font-weight-heading: 800;');
    expect(copied).not.toContain('--font-display: 0px;');
    expect(copied).not.toContain('--font-weight-display: 0;');
  } finally {
    vi.unstubAllGlobals();
  }
});

it('keeps bulk radius CSS aligned with saved radius names and values', () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', Object.create(navigator, { clipboard: { value: { writeText } } }));
  try {
    localStorage.setItem('atria:foundation-resource:radius:soft-radius', JSON.stringify([
      { name: 'Sharp', value: 2 },
      { name: 'Soft', value: 8 },
      { name: 'Round', value: 14 },
      { name: 'Pill', value: 24 },
      { name: 'Full', value: 999 },
    ]));

    openLibrary();
    fireEvent.click(screen.getByLabelText('Select Soft Corners'));
    const radiusSection = screen.getByRole('heading', { name: 'Radius & shadows' }).closest('section');
    fireEvent.click(within(radiusSection).getByRole('button', { name: 'Copy selected CSS (1)' }));

    const copied = writeText.mock.lastCall[0];
    expect(copied).toContain('--radius-sharp: 2px;');
    expect(copied).toContain('--radius-soft: 8px;');
    expect(copied).toContain('--radius-full: 999px;');
  } finally {
    vi.unstubAllGlobals();
  }
});

it('returns from a foundation detail with filters and copy selections intact', () => {
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/explore/foundations']}>
        <Routes>
          <Route path="/explore/foundations" element={<Foundations />} />
          <Route path="/explore/foundations/:categoryId/:resourceId" element={<Foundations />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );
  fireEvent.change(screen.getByLabelText('Search foundations'), { target: { value: 'color oceanic' } });
  fireEvent.change(screen.getByLabelText('Filter by category'), { target: { value: 'Typography' } });
  expect(screen.getByRole('status')).toHaveTextContent('No foundations match');
  fireEvent.change(screen.getByLabelText('Filter by category'), { target: { value: 'Colour palettes' } });
  fireEvent.click(screen.getByLabelText('Select Oceanic'));
  fireEvent.click(screen.getByRole('button', { name: 'Open foundation Oceanic' }));
  fireEvent.click(screen.getByRole('button', { name: 'All foundations' }));
  expect(screen.getByLabelText('Select Oceanic')).toBeChecked();
  expect(screen.getByLabelText('Search foundations')).toHaveValue('color oceanic');
  expect(screen.getByLabelText('Filter by category')).toHaveValue('Colour palettes');
  expect(screen.getAllByRole('article')).toHaveLength(1);
});
