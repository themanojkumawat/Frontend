import { useEffect, useState } from 'react'
import api from '../services/api'
import { Log } from '../types'

export default function Logs() {
  const [logs, setLogs] = useState<Log[]>([])
  const [loading, setLoading] = useState(true)
  const [levelFilter, setLevelFilter] = useState<string>('')
  const [skip, setSkip] = useState(0)
  const limit = 50

  const fetchLogs = async (reset = false) => {
    const offset = reset ? 0 : skip
    try {
      const params: { skip: number; limit: number; level?: string } = {
        skip: offset,
        limit,
      }
      if (levelFilter) params.level = levelFilter
      const response = await api.get<Log[]>('/logs', { params })
      if (reset) {
        setLogs(response.data)
        setSkip(limit)
      } else {
        setLogs((prev) => (offset === 0 ? response.data : [...prev, ...response.data]))
        setSkip(offset + response.data.length)
      }
    } catch (error) {
      console.error('Failed to fetch logs:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setLoading(true)
    fetchLogs(true)
  }, [levelFilter])

  const getLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'error':
        return 'bg-red-100 text-red-800'
      case 'warning':
        return 'bg-yellow-100 text-yellow-800'
      case 'info':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusColor = (code: number | null) => {
    if (code == null) return 'text-gray-500'
    if (code >= 500) return 'text-red-600'
    if (code >= 400) return 'text-amber-600'
    return 'text-green-600'
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Logs</h1>
          <p className="mt-2 text-sm text-gray-600">
            Request logs (auto) and custom entries. Filter by level.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Level</label>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
          >
            <option value="">All</option>
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="error">Error</option>
          </select>
        </div>
      </div>

      {loading && logs.length === 0 ? (
        <div className="text-center py-12">Loading...</div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {logs.map((log) => (
              <li key={log.id}>
                <div className="px-4 py-3 sm:px-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getLevelColor(log.level)}`}
                        >
                          {log.level}
                        </span>
                        {log.status_code != null && (
                          <span className={`text-xs font-mono font-medium ${getStatusColor(log.status_code)}`}>
                            {log.status_code}
                          </span>
                        )}
                        <span className="text-sm text-gray-500 truncate">
                          {log.method} {log.endpoint}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-gray-900">{log.message}</p>
                      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span>{new Date(log.created_at).toLocaleString()}</span>
                        {log.duration_ms != null && (
                          <span>{log.duration_ms} ms</span>
                        )}
                        {log.ip_address && (
                          <span className="font-mono">{log.ip_address}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {logs.length >= limit && (
            <div className="border-t border-gray-200 px-4 py-3 text-center">
              <button
                onClick={() => fetchLogs(false)}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
              >
                Load more
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
