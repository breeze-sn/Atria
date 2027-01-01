import { db } from './database.js';
import { provision } from './accounts.js';

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL first.');
try {
  console.log(await provision(db));
} finally {
  await db.$disconnect();
}
