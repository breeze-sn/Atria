import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import { transformWithOxc } from 'vite'
import Docs from '../src/Docs.jsx'
import { ThemeProvider } from '../src/context/ThemeContext.jsx'
import { library } from '../src/data/componentLibrary.js'
import { examples, usageCode } from '../src/data/usageGuides.js'

function openDocs(path = '/docs') {
  render(<ThemeProvider><MemoryRouter initialEntries={[path]}><Docs /></MemoryRouter></ThemeProvider>)
}

afterEach(() => vi.unstubAllGlobals())

it('searches APIs, recovers from no results and focuses the selected guide', () => {
  openDocs()
  const input = screen.getByRole('searchbox')
  fireEvent.change(input, { target: { value: 'zzzzzz' } })
  expect(screen.getByText(/No matches/)).toBeInTheDocument()
  fireEvent.click(screen.getByText('Clear search'))
  expect(input).toHaveFocus()
  fireEvent.change(input, { target: { value: 'selectfield' } })
  fireEvent.click(screen.getAllByRole('link', { name: 'Dropdown select' })[0])
  expect(screen.getByRole('region', { name: 'Components' })).toHaveFocus()
  expect(screen.getByLabelText('Example.jsx')).toHaveTextContent('SelectField')
})

it('deep links to the library source and copies the displayed file', async () => {
  const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error())
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  openDocs('/docs#components/badge')
  fireEvent.click(screen.getByRole('button', { name: 'React' }))
  fireEvent.click(screen.getByLabelText('Copy Badge.jsx'))
  expect(await screen.findByText('Copied')).toBeInTheDocument()
  expect(writeText).toHaveBeenCalledWith(library.find(item => item.id === 'badge').code)
  fireEvent.click(screen.getByRole('button', { name: 'CSS' }))
  fireEvent.click(screen.getByLabelText('Copy Badge.css'))
  expect(await screen.findByText(/Clipboard unavailable/)).toBeInTheDocument()
  expect(screen.getByLabelText('Badge.css')).toHaveTextContent('.badge')
})

it.each(library)('compiles the $name source and its matching usage example', async item => {
  const name = examples[item.id].name
  expect(item.code).toContain('export function ' + name + '(')
  expect(usageCode(item.id)).toContain('import { ' + name + ' }')
  for (const code of [item.code, usageCode(item.id)]) {
    await expect(transformWithOxc(code, 'example.jsx', { lang: 'jsx' })).resolves.toBeTruthy()
  }
})
