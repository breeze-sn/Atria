import React, { useState } from 'react';
import { MAX_BYTES, validateBackup } from '../data/workspaceBackup.js';

export default function WorkspaceBackup({ snapshot, onRestore }) {
  const [key, setKey] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const current = () => validateBackup({ version: 1, ...snapshot() });

  async function run(action) {
    setPending(null);
    setBusy(true);
    setMessage('Working?');
    try {
      setMessage(await action());
    } catch (error) {
      setMessage(error instanceof SyntaxError ? 'Unreadable backup file.' : error.message);
    } finally {
      setBusy(false);
    }
  }

  function download() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(current())], { type: 'application/json' }));
    link.download = 'atria-studio.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    return 'Download requested.';
  }

  function preview(data) {
    setPending(validateBackup(data));
    return data.projects.length + ' project(s) ready. Existing projects will be kept.';
  }

  async function cloud(save) {
    const body = save ? JSON.stringify(current()) : undefined;
    const response = await fetch('/api/backups', {
      method: save ? 'POST' : 'GET', body, redirect: 'error',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 401) return 'Check your private account key.';
    if (!save && response.status === 404 && response.headers.get('content-type')?.startsWith('text/plain'))
      return 'No backup found for this account.';
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json'))
      return 'Backup service unavailable. Retry or download a file.';
    return save ? 'Private backup saved.' : preview(await response.json());
  }

  return <details className="workspace-backup">
    <summary>Back up or restore Studio projects</summary>
    <p>Includes all projects, canvas components and Studio tokens. Files contain private data.</p>
    <fieldset disabled={busy}>
      <button onClick={() => run(download)}>Download JSON</button>
      <label>Import JSON
        <input type="file" accept=".json" onChange={event => {
          const file = event.target.files[0];
          event.target.value = '';
          if (file) run(async () => file.size > MAX_BYTES ? 'File exceeds 1 MiB.' : preview(JSON.parse(await file.text())));
        }} />
      </label>
      <label>Private account key (from your host)
        <input type="password" autoComplete="off" value={key} onChange={event => {
          setKey(event.target.value.trim());
          setPending(null);
          setMessage('');
        }} />
      </label>
      <button disabled={!key} onClick={() => run(() => cloud(true))}>Save online</button>
      <button disabled={!key} onClick={() => run(() => cloud(false))}>Load latest backup</button>
    </fieldset>
    <p role="status">{message}</p>
    {pending && <button onClick={() => onRestore(pending)}>Restore as copies</button>}
  </details>;
}
