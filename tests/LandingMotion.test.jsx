import React from 'react';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
} from '@testing-library/react';
import {
  describe,
  it,
  expect,
  afterEach,
  vi,
} from 'vitest';
import App from '../src/App';

describe('Landing page motion interactions', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders the kinetic typography content', () => {
    render(<App />);

    expect(
      screen.getByText('make sense.')
    ).toBeInTheDocument();
  });

  it('shows component anatomy in its collapsed state', () => {
    render(<App />);

    const toggle = screen.getByRole('button', {
      name: /show anatomy/i,
    });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('expands and reassembles component anatomy', () => {
    render(<App />);

    const toggle = screen.getByRole('button', {
      name: /show anatomy/i,
    });

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(/content & icon/i)).toBeInTheDocument();
    expect(screen.getByText(/horizontal padding/i)).toBeInTheDocument();
    expect(screen.getByText(/surface & border/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /reassemble/i })
    );

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/content & icon/i)).not.toBeInTheDocument();
  });

  it('preserves the input playground interaction', () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole('button', { name: /^input$/i })
    );

    const input = screen.getByRole('textbox', {
      name: /email address/i,
    });

    fireEvent.change(input, {
      target: { value: 'user@example.com' },
    });

    expect(input).toHaveValue('user@example.com');
  });

  it('preserves the badge playground', () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole('button', { name: /^badge$/i })
    );

    expect(screen.getByText('Stable')).toBeInTheDocument();
    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  it('initially selects the 16px spacing token', () => {
    render(<App />);

    expect(
      screen.getByRole('button', { name: '16px' })
    ).toHaveAttribute('aria-pressed', 'true');

    expect(
      screen.getByText('--atria-space-4: 16px;')
    ).toBeInTheDocument();
  });

  it.each([
    [8, '--atria-space-2: 8px;'],
    [16, '--atria-space-4: 16px;'],
    [24, '--atria-space-5: 24px;'],
  ])('updates and copies the %ipx spacing token', async (value, token) => {
    const writeText = vi.fn().mockResolvedValue(undefined);

    vi.stubGlobal('navigator', {
      ...window.navigator,
      clipboard: { writeText },
    });

    render(<App />);

    const option = screen.getByRole('button', {
      name: `${value}px`,
    });

    fireEvent.click(option);

    expect(option).toHaveAttribute('aria-pressed', 'true');

    expect(
      screen.getByText(`Component gap: ${value}px`)
    ).toBeInTheDocument();

    expect(screen.getByText(token)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /copy token/i })
    );

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(token);
      expect(screen.getByText('COPIED')).toBeInTheDocument();
    });
  });
});