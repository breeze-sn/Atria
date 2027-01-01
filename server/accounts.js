import { createHash, randomBytes } from 'node:crypto';

export const digest = key => createHash('sha256').update(key).digest('hex');

export async function provision(db) {
  const key = randomBytes(32).toString('hex');
  await db.account.create({ data: { keyHash: digest(key) } });
  return key;
}
