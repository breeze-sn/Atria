import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import Foundations from '../src/pages/Foundations.jsx';
import { ThemeProvider } from '../src/context/ThemeContext.jsx';

const storageKey = 'atria:foundation-resource:typography:modern-sans';

function openResource() {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={['/explore/foundations/typography/modern-sans']}>
        <Routes>
          <Route path="/explore/foundations/:categoryId/:resourceId" element={<Foundations />} />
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
