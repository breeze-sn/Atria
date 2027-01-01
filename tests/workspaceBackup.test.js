// @vitest-environment node
import { expect, it } from 'vitest';
import express from 'express';
import { once } from 'node:events';
import { backupRouter } from '../server/routes/backups.js';
import { provision } from '../server/accounts.js';
import { restoreCopies, validateBackup } from '../src/data/workspaceBackup.js';

const project = { id: 'p', name: 'Draft', items: [], tokens: [{name:'space',kind:'dimension',value:'4px'}] };
const data = { version: 1, activeId: 'p', projects: [project] };

it('restores independent copies even with identical names and IDs', () => {
  const result = restoreCopies(data, data);
  expect(result.projects[0]).toEqual(project);
  expect(result.projects[1].name).toBe('Draft 2');
  expect(result.activeId).toBe(result.projects[1].id);
  expect(result.activeId).not.toBe('p');
  expect(result.projects[1].tokens).not.toBe(project.tokens);
});

it('rejects unsafe, oversized or incomplete imports before merging', () => {
  for (const change of [{version:2}, {activeId:'missing'}, {projects:[project,project]},
    {projects:[{...project,items:[{id:'a',bg:'url(https://example.org)'}]}]},
    {projects:[{...project,name:'a'.repeat(1048576)}]}]) {
    expect(() => validateBackup({...data,...change})).toThrow();
  }
});

it('authenticates, scopes reads, validates uploads and handles database outages', async () => {
  const accounts = new Map();
  const rows = [];
  const db = {
    account: {
      create: ({data}) => accounts.set(data.keyHash, { id: accounts.size + 1 }),
      findUnique: ({where}) => accounts.get(where.keyHash),
    },
    backup: {
      create: ({data}) => ({ id: rows.push(data) }),
      findFirst: ({where}) => rows.findLast(row => row.ownerId === where.ownerId),
    },
  };
  const alice = await provision(db);
  const bob = await provision(db);
  expect(accounts.has(alice)).toBe(false);
  const server = express().use(backupRouter(db)).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const request = (key, body) => fetch('http://127.0.0.1:' + server.address().port, {
    method: body ? 'POST' : 'GET', body: JSON.stringify(body),
    headers: { authorization: 'Bearer ' + key, 'content-type': 'application/json' },
  });
  try {
    expect((await request('')).status).toBe(401);
    expect((await request('0'.repeat(64),data)).status).toBe(401);
    expect((await request(alice,{...data,ownerId:2})).status).toBe(400);
    expect((await request(alice,data)).status).toBe(201);
    expect((await request(bob)).status).toBe(404);
    expect(await (await request(alice)).json()).toEqual(data);
    db.backup.create = () => { throw Error('offline'); };
    expect((await request(alice,data)).status).toBe(503);
    expect(rows).toHaveLength(1);
  } finally {
    server.close();
  }
});
