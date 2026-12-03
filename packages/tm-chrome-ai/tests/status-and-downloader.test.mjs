import assert from 'node:assert/strict'
import test from 'node:test'
import {
  ChromeAIError,
  checkChromeLocalAIStatus,
  downloadChromeLocalModels
} from '../dist/index.js'

test('checkChromeLocalAIStatus returns UNSUPPORTED when APIs are absent', async () => {
  const status = await checkChromeLocalAIStatus({ runtime: {} })
  assert.equal(status.overallStatus, 'UNSUPPORTED')
  assert.equal(status.browserSupported, false)
  assert.equal(status.hasLanguageModelAPI, false)
  assert.equal(status.canRunOffline, false)
  assert.ok(status.fallbackHint)
})

test('checkChromeLocalAIStatus returns UNSUPPORTED when hardware is unavailable', async () => {
  const status = await checkChromeLocalAIStatus({
    runtime: {
      LanguageModel: {
        availability: async () => 'unavailable',
        create: async () => { throw new Error('should not be called') }
      },
      Translator: {
        availability: async () => 'available',
        create: async () => { throw new Error('should not be called') }
      }
    }
  })
  assert.equal(status.overallStatus, 'UNSUPPORTED')
  assert.equal(status.browserSupported, true)
  assert.equal(status.components.languageModel, 'unavailable')
  assert.match(status.reason || '', /22GB/i)
})

test('checkChromeLocalAIStatus distinguishes NEEDS_DOWNLOAD, DOWNLOADING, and READY with params', async () => {
  let lmAvail = 'downloadable'
  let trAvail = 'available'

  const runtime = {
    LanguageModel: {
      availability: async () => lmAvail,
      params: async () => ({
        defaultTopK: 3,
        maxTopK: 128,
        defaultTemperature: 1,
        maxTemperature: 2
      }),
      create: async () => { throw new Error('unused') }
    },
    Translator: {
      availability: async () => trAvail,
      create: async () => { throw new Error('unused') }
    }
  }

  const needsDownload = await checkChromeLocalAIStatus({ runtime })
  assert.equal(needsDownload.overallStatus, 'NEEDS_DOWNLOAD')
  assert.equal(needsDownload.params?.maxTopK, 128)

  trAvail = 'downloading'
  const downloading = await checkChromeLocalAIStatus({ runtime })
  assert.equal(downloading.overallStatus, 'DOWNLOADING')

  lmAvail = 'available'
  trAvail = 'available'
  const ready = await checkChromeLocalAIStatus({ runtime })
  assert.equal(ready.overallStatus, 'READY')
  assert.equal(ready.canRunOffline, true)
  assert.equal(ready.supportsVietnamesePipeline, true)
})

test('downloadChromeLocalModels downloads missing packs with progress and destroys temp sessions', async () => {
  let lmAvail = 'downloadable'
  let viToEnAvail = 'downloadable'
  let enToViAvail = 'downloadable'
  let destroyedTranslators = 0
  let destroyedSessions = 0

  const makeMonitor = (steps) => {
    const listeners = []
    return {
      monitor: {
        addEventListener(type, fn) {
          if (type === 'downloadprogress') listeners.push(fn)
        }
      },
      emitAll() {
        for (const loaded of steps) {
          for (const fn of listeners) fn({ loaded })
        }
      }
    }
  }

  const runtime = {
    Translator: {
      availability: async ({ sourceLanguage, targetLanguage }) => {
        if (sourceLanguage === 'vi' && targetLanguage === 'en') return viToEnAvail
        return enToViAvail
      },
      create: async ({ sourceLanguage, targetLanguage, monitor }) => {
        const m = makeMonitor([0.25, 0.75])
        monitor?.(m.monitor)
        m.emitAll()
        if (sourceLanguage === 'vi' && targetLanguage === 'en') viToEnAvail = 'available'
        else enToViAvail = 'available'
        return {
          translate: async t => t,
          destroy: () => { destroyedTranslators++ }
        }
      }
    },
    LanguageModel: {
      availability: async () => lmAvail,
      params: async () => ({
        defaultTopK: 3,
        maxTopK: 64,
        defaultTemperature: 0.8,
        maxTemperature: 2
      }),
      create: async ({ monitor }) => {
        const m = makeMonitor([0.5, 1])
        monitor?.(m.monitor)
        m.emitAll()
        lmAvail = 'available'
        return {
          inputUsage: 0,
          inputQuota: 4096,
          prompt: async () => 'ok',
          promptStreaming: async function* () {},
          clone: async function () { return this },
          destroy: () => { destroyedSessions++ }
        }
      }
    }
  }

  const events = []
  const finalStatus = await downloadChromeLocalModels({
    runtime,
    onProgress: e => events.push(e)
  })

  assert.equal(finalStatus.overallStatus, 'READY')
  assert.equal(destroyedTranslators, 2)
  assert.equal(destroyedSessions, 1)
  assert.ok(events.some(e => e.stage === 'translator-vi-en' && e.percent === 25))
  assert.ok(events.some(e => e.stage === 'translator-en-vi' && e.percent === 100))
  assert.ok(events.some(e => e.stage === 'language-model' && e.overallPercent === 100))
})

test('downloadChromeLocalModels aborts cleanly when AbortSignal is triggered', async () => {
  const controller = new AbortController()
  controller.abort()

  await assert.rejects(
    () => downloadChromeLocalModels({
      runtime: {},
      signal: controller.signal
    }),
    err => err instanceof ChromeAIError && err.code === 'chrome-ai.aborted'
  )
})
