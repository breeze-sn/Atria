import express from 'express';
import { digest } from '../accounts.js';
import { MAX_BYTES, validateBackup } from '../../src/data/workspaceBackup.js';

export function backupRouter(db) {
  const router = express.Router();
  router.use(async (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    const key = /^Bearer ([a-f0-9]{64})$/.exec(req.get('authorization'))?.[1];
    const account = key && await db.account.findUnique({
      where: { keyHash: digest(key) }, select: { id: true },
    });
    if (!account) return res.sendStatus(401);
    res.locals.ownerId = account.id;
    next();
  });

  router.post('/', express.json({ limit: MAX_BYTES }), async (req, res) => {
    try {
      validateBackup(req.body);
    } catch {
      return res.sendStatus(400);
    }
    const saved = await db.backup.create({
      data: { ownerId: res.locals.ownerId, workspace: req.body },
      select: { id: true },
    });
    res.status(201).json(saved);
  });

  router.get('/', async (req, res) => {
    const backup = await db.backup.findFirst({
      where: { ownerId: res.locals.ownerId }, orderBy: { id: 'desc' },
      select: { workspace: true },
    });
    if (!backup) return res.sendStatus(404);
    res.json(backup.workspace);
  });

  router.use((error, req, res, next) => {
    res.sendStatus(error.status === 413 ? 413 : error.status === 400 ? 400 : 503);
  });
  return router;
}
