import assert from 'node:assert/strict';
import test from 'node:test';
import { shareInbox } from '../src/lib/share-inbox.ts';

class MemoryCache {
  entries = new Map();
  async keys() {
    return [...this.entries.keys()].map(
      (path) => new Request(new URL(path, 'https://test.example')),
    );
  }
  async match(path) {
    return this.entries.get(path)?.clone();
  }
  async put(path, response) {
    this.entries.set(path, response);
  }
  async delete(path) {
    return this.entries.delete(
      path instanceof Request ? new URL(path.url).pathname : path,
    );
  }
}

async function save(cache, scope, expiresAt) {
  const batch = crypto.randomUUID();
  await cache.put(shareInbox.filePath(batch, 0), new Response('photo'));
  await shareInbox.writeBatch(cache, batch, {
    scopeId: scope.id,
    ownerId: scope.ownerId,
    expiresAt,
    files: [{ name: 'photo.jpg', size: 5 }],
  });
  return batch;
}

test('switching scope deletes photos and metadata for the previous login only', async () => {
  const cache = new MemoryCache();
  const now = Date.now();
  const alice = {
    id: 'alice-session',
    ownerId: 'alice',
    expiresAt: now + 5000,
  };
  const bob = { id: 'bob-session', ownerId: 'bob', expiresAt: now + 5000 };
  const aliceBatch = await save(cache, alice, now + 4000);
  const bobBatch = await save(cache, bob, now + 4000);
  assert.equal(await shareInbox.prune(cache, bob, now), 5);
  assert.equal(await shareInbox.readBatch(cache, aliceBatch), null);
  assert.equal(
    await cache.match(shareInbox.filePath(aliceBatch, 0)),
    undefined,
  );
  assert.equal((await shareInbox.readBatch(cache, bobBatch)).ownerId, 'bob');
});

test('expiry and interrupted writes remove photo bytes even when no batch is visible', async () => {
  const cache = new MemoryCache();
  const now = Date.now();
  const scope = { id: 'expired', ownerId: 'alice', expiresAt: now };
  const batch = await save(cache, scope, now + 4000);
  const unfinished = shareInbox.filePath(crypto.randomUUID(), 0);
  await cache.put(unfinished, new Response('unfinished photo'));
  assert.equal(await shareInbox.prune(cache, scope, now), 0);
  assert.equal(await shareInbox.readBatch(cache, batch), null);
  assert.equal(await cache.match(shareInbox.filePath(batch, 0)), undefined);
  assert.equal(await cache.match(unfinished), undefined);
});

test('a guest handoff survives only its exact destination login scope', async () => {
  const cache = new MemoryCache();
  const now = Date.now();
  const guest = { id: 'guest', ownerId: null, expiresAt: null };
  const batch = await save(cache, guest, now + 4000);
  const record = await shareInbox.readBatch(cache, batch);
  await shareInbox.writeBatch(cache, batch, { ...record, pendingLogin: true });
  const login = {
    id: 'alice-first-login',
    ownerId: 'alice',
    expiresAt: now + 4000,
    handoffBatch: batch,
    handoffScopeId: guest.id,
  };
  assert.equal(await shareInbox.prune(cache, login, now), 5);
  assert.equal(
    await shareInbox.prune(
      cache,
      {
        id: 'alice-second-login',
        ownerId: 'alice',
        expiresAt: now + 4000,
      },
      now,
    ),
    0,
  );
  assert.equal(await cache.match(shareInbox.filePath(batch, 0)), undefined);
});

test('expired destination clears an unclaimed guest handoff immediately', async () => {
  const cache = new MemoryCache();
  const now = Date.now();
  const guest = { id: 'guest', ownerId: null, expiresAt: null };
  const batch = await save(cache, guest, now + 4000);
  const record = await shareInbox.readBatch(cache, batch);
  await shareInbox.writeBatch(cache, batch, { ...record, pendingLogin: true });
  const scope = {
    id: 'signed-in',
    ownerId: 'alice',
    expiresAt: now,
    handoffBatch: batch,
    handoffScopeId: guest.id,
  };
  assert.equal(await shareInbox.prune(cache, scope, now), 0);
  assert.equal(await cache.match(shareInbox.filePath(batch, 0)), undefined);
});
