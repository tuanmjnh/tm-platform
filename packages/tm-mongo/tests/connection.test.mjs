import test from 'node:test'
import assert from 'node:assert/strict'
import { createMongoConnectionManager } from '../dist/index.js'

function fakeConnection({ fail = false, gate = null } = {}) {
  const listeners = new Map()
  const conn = {
    readyState: 1,
    closeCount: 0,
    async asPromise() {
      if (gate) await gate
      if (fail) throw new Error('boom')
      return conn
    },
    async close() {
      conn.readyState = 0
      conn.closeCount += 1
    },
    on(event, listener) {
      listeners.set(event, listener)
      return conn
    },
    emit(event, arg) {
      listeners.get(event)?.(arg)
    }
  }
  return conn
}

function factoryOf(...connections) {
  const calls = []
  const queue = [...connections]
  return {
    calls,
    createConnection(uri, options) {
      calls.push({ uri, options })
      return queue.length > 1 ? queue.shift() : queue[0]
    }
  }
}

function silentManager(factory, cooldownMs) {
  return createMongoConnectionManager({
    createConnection: factory.createConnection,
    cooldownMs,
    log: () => {}
  })
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

test('empty or blank uri resolves null without connecting', async () => {
  const factory = factoryOf(fakeConnection())
  const manager = silentManager(factory)

  assert.equal(await manager.get('', 'db', 'empty-uri'), null)
  assert.equal(await manager.get('   ', 'db', 'empty-uri'), null)
  assert.equal(await manager.get(undefined, 'db', 'empty-uri'), null)
  assert.equal(factory.calls.length, 0)
})

test('concurrent calls share one connection and later calls reuse it', async () => {
  let release
  const gate = new Promise(resolve => { release = resolve })
  const conn = fakeConnection({ gate })
  const factory = factoryOf(conn)
  const manager = silentManager(factory)

  const first = manager.get('mongodb://x', 'db', 'dedupe')
  const second = manager.get('mongodb://x', 'db', 'dedupe')
  release()
  const [a, b] = await Promise.all([first, second])

  assert.equal(a, conn)
  assert.equal(b, conn)
  assert.equal(factory.calls.length, 1)
  assert.deepEqual(factory.calls[0].options, {
    dbName: 'db',
    bufferCommands: false,
    maxPoolSize: 2,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 15000,
    connectTimeoutMS: 10000,
    heartbeatFrequencyMS: 10000,
    retryWrites: true,
    authSource: 'admin'
  })

  assert.equal(await manager.get('mongodb://x', 'db', 'dedupe'), conn)
  assert.equal(factory.calls.length, 1)
})

test('changed uri closes the old pool and reconnects', async () => {
  const oldConn = fakeConnection()
  const newConn = fakeConnection()
  const factory = factoryOf(oldConn, newConn)
  const manager = silentManager(factory)

  assert.equal(await manager.get('mongodb://a', 'db', 'switch-uri'), oldConn)
  assert.equal(await manager.get('mongodb://b', 'db', 'switch-uri'), newConn)
  assert.equal(oldConn.closeCount, 1)
  assert.equal(factory.calls.length, 2)
})

test('changed database name closes the old pool and reconnects', async () => {
  const firstConn = fakeConnection()
  const secondConn = fakeConnection()
  const factory = factoryOf(firstConn, secondConn)
  const manager = silentManager(factory)

  assert.equal(await manager.get('mongodb://x', 'db-one', 'switch-db'), firstConn)
  assert.equal(await manager.get('mongodb://x', 'db-two', 'switch-db'), secondConn)
  assert.equal(firstConn.closeCount, 1)
  assert.equal(factory.calls.length, 2)
})

test('failed connect resolves null, then a cooldown gate delays the retry', async () => {
  const good = fakeConnection()
  let attempt = 0
  const calls = []
  const manager = createMongoConnectionManager({
    cooldownMs: 30,
    log: () => {},
    createConnection(uri, options) {
      calls.push({ uri, options })
      attempt += 1
      return attempt === 1 ? fakeConnection({ fail: true }) : good
    }
  })

  assert.equal(await manager.get('mongodb://x', 'db', 'cooldown'), null)
  assert.equal(await manager.get('mongodb://x', 'db', 'cooldown'), null)
  assert.equal(calls.length, 1)

  await wait(50)
  assert.equal(await manager.get('mongodb://x', 'db', 'cooldown'), good)
  assert.equal(calls.length, 2)
})

test('a synchronous factory throw resolves null instead of rejecting', async () => {
  const manager = createMongoConnectionManager({
    log: () => {},
    createConnection() {
      throw new Error('bad uri')
    }
  })

  assert.equal(await manager.get('mongodb://x', 'db', 'sync-throw'), null)
})

test('a disconnected pool is replaced on the next call', async () => {
  const firstConn = fakeConnection()
  const secondConn = fakeConnection()
  const factory = factoryOf(firstConn, secondConn)
  const manager = silentManager(factory, 0)

  assert.equal(await manager.get('mongodb://x', 'db', 'disconnect'), firstConn)
  firstConn.emit('disconnected')
  assert.equal(await manager.get('mongodb://x', 'db', 'disconnect'), secondConn)
  assert.equal(factory.calls.length, 2)
})

test('a drop is retried only after the cooldown window', async () => {
  const firstConn = fakeConnection()
  const secondConn = fakeConnection()
  const factory = factoryOf(firstConn, secondConn)
  const manager = silentManager(factory, 30)

  assert.equal(await manager.get('mongodb://x', 'db', 'drop-cooldown'), firstConn)
  firstConn.emit('disconnected')
  assert.equal(await manager.get('mongodb://x', 'db', 'drop-cooldown'), null)
  assert.equal(factory.calls.length, 1)

  await wait(50)
  assert.equal(await manager.get('mongodb://x', 'db', 'drop-cooldown'), secondConn)
  assert.equal(factory.calls.length, 2)
})

test('an error event on the live pool clears the cache', async () => {
  const firstConn = fakeConnection()
  const secondConn = fakeConnection()
  const factory = factoryOf(firstConn, secondConn)
  const manager = silentManager(factory, 0)

  assert.equal(await manager.get('mongodb://x', 'db', 'error-event'), firstConn)
  firstConn.emit('error', new Error('socket hang up'))
  assert.equal(await manager.get('mongodb://x', 'db', 'error-event'), secondConn)
  assert.equal(factory.calls.length, 2)
})

test('a late event from a replaced pool does not evict the current one', async () => {
  const oldConn = fakeConnection()
  const newConn = fakeConnection()
  const factory = factoryOf(oldConn, newConn)
  const manager = silentManager(factory)

  assert.equal(await manager.get('mongodb://a', 'db', 'stale-event'), oldConn)
  assert.equal(await manager.get('mongodb://b', 'db', 'stale-event'), newConn)

  oldConn.emit('disconnected')
  oldConn.emit('error', new Error('late'))

  assert.equal(await manager.get('mongodb://b', 'db', 'stale-event'), newConn)
  assert.equal(factory.calls.length, 2)
})

test('close targets one pool by name or every pool without one', async () => {
  const alpha = fakeConnection()
  const beta = fakeConnection()
  const factory = factoryOf(alpha, beta)
  const manager = silentManager(factory)

  await manager.get('mongodb://x', 'db-a', 'close-one')
  await manager.get('mongodb://x', 'db-b', 'close-two')

  await manager.close('close-one')
  assert.equal(alpha.closeCount, 1)
  assert.equal(beta.closeCount, 0)

  await manager.close()
  assert.equal(beta.closeCount, 1)
})

test('a closed pool reconnects instead of returning the dead one', async () => {
  const firstConn = fakeConnection()
  const secondConn = fakeConnection()
  const factory = factoryOf(firstConn, secondConn)
  const manager = silentManager(factory)

  assert.equal(await manager.get('mongodb://x', 'db', 'reopen'), firstConn)
  assert.equal(manager.isConnected('reopen'), true)
  await manager.close('reopen')
  assert.equal(manager.isConnected('reopen'), false)
  assert.equal(await manager.get('mongodb://x', 'db', 'reopen'), secondConn)
  assert.equal(factory.calls.length, 2)
})

test('driver error logs never expose MongoDB URI credentials', async () => {
  const logged = []
  const manager = createMongoConnectionManager({
    log: (_level, message) => logged.push(message),
    createConnection() {
      return {
        readyState: 0,
        async asPromise() {
          throw new Error('auth failed for mongodb+srv://admin:SuperSecret123@cluster.mongodb.net/prod')
        },
        async close() {},
        on() { return this }
      }
    }
  })

  assert.equal(await manager.get('mongodb+srv://admin:SuperSecret123@cluster.mongodb.net/prod', 'prod', 'redact-test'), null)
  assert.equal(logged.length, 1)
  assert.equal(logged[0].includes('SuperSecret123'), false)
  assert.equal(logged[0].includes('mongodb+srv://[REDACTED]@cluster.mongodb.net/prod'), true)
})
