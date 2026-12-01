import type { AIUsagePeriod, AIUsageSnapshot } from './types'

export interface AIUsageProvider {
  getUsage(input: {
    connectionId: string
    providerId: string
    period?: AIUsagePeriod
    signal?: AbortSignal
  }): Promise<AIUsageSnapshot>
}

export function createUnsupportedUsageProvider(
  message = 'Not supported by this provider/API',
  docsUrl?: string
): AIUsageProvider {
  return {
    async getUsage(input): Promise<AIUsageSnapshot> {
      return {
        providerId: input.providerId,
        connectionId: input.connectionId,
        fetchedAt: new Date().toISOString(),
        status: 'unsupported',
        metrics: [],
        message,
        docsUrl
      }
    }
  }
}

export function mapUsageHttpError(
  status: number,
  input: { providerId: string; connectionId: string; docsUrl?: string }
): AIUsageSnapshot {
  const fetchedAt = new Date().toISOString()
  if (status === 401 || status === 403) {
    return {
      providerId: input.providerId,
      connectionId: input.connectionId,
      fetchedAt,
      status: 'not_authorized',
      metrics: [],
      message: 'Provider credential lacks organization/usage read permissions',
      docsUrl: input.docsUrl
    }
  }
  if (status === 429) {
    return {
      providerId: input.providerId,
      connectionId: input.connectionId,
      fetchedAt,
      status: 'temporarily_unavailable',
      metrics: [],
      message: 'Rate limited while querying usage endpoint (429)',
      docsUrl: input.docsUrl
    }
  }
  return {
    providerId: input.providerId,
    connectionId: input.connectionId,
    fetchedAt,
    status: 'temporarily_unavailable',
    metrics: [],
    message: `Usage endpoint returned HTTP ${status}`,
    docsUrl: input.docsUrl
  }
}
