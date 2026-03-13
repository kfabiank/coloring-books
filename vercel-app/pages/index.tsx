import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { BarChart3, Download, Play, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react'

interface GenerationResult {
  page: number
  title: string
  status: 'success' | 'failed' | 'pending'
  url?: string
  generatedAt?: string
}

interface GenerationStatus {
  status: 'idle' | 'generating' | 'completed' | 'failed'
  progress: number
  total: number
  results: GenerationResult[]
  errors: string[]
  elapsed: number
}

export default function Home() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [status, setStatus] = useState<GenerationStatus | null>(null)
  const [pageRange, setPageRange] = useState({ start: 1, end: 30 })

  const startGeneration = async () => {
    try {
      setIsGenerating(true)
      const response = await axios.post('/api/generate', {
        action: 'start',
        pageRange: [pageRange.start, pageRange.end],
      })
      setSessionId(response.data.sessionId)
    } catch (error) {
      console.error('Error starting generation:', error)
      alert('Failed to start generation')
      setIsGenerating(false)
    }
  }

  // Poll for status updates
  useEffect(() => {
    if (!sessionId) return

    const interval = setInterval(async () => {
      try {
        const response = await axios.post('/api/generate', {
          action: 'status',
          sessionId,
        })
        setStatus(response.data)

        if (response.data.status === 'completed' || response.data.status === 'failed') {
          setIsGenerating(false)
        }
      } catch (error) {
        console.error('Error fetching status:', error)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [sessionId])

  const successCount = status?.results.filter(r => r.status === 'success').length || 0
  const failedCount = status?.results.filter(r => r.status === 'failed').length || 0
  const progressPercent = status?.total ? (status.progress / status.total) * 100 : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-purple-900 mb-2">🎨 Coloring Book Generator</h1>
          <p className="text-lg text-purple-700">Create professional children's coloring book illustrations with AI</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Control Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Generation Settings</h2>

              {/* Page Range */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Page Range</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={pageRange.start}
                    onChange={(e) => setPageRange({ ...pageRange, start: parseInt(e.target.value) })}
                    disabled={isGenerating}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100"
                    placeholder="Start"
                  />
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={pageRange.end}
                    onChange={(e) => setPageRange({ ...pageRange, end: parseInt(e.target.value) })}
                    disabled={isGenerating}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100"
                    placeholder="End"
                  />
                </div>
                <p className="text-xs text-gray-500">Generating {pageRange.end - pageRange.start + 1} pages</p>
              </div>

              {/* Quick Presets */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Quick Presets</label>
                <div className="space-y-2">
                  <button
                    onClick={() => setPageRange({ start: 1, end: 1 })}
                    disabled={isGenerating}
                    className="w-full px-3 py-2 bg-yellow-50 hover:bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Test (1 Page)
                  </button>
                  <button
                    onClick={() => setPageRange({ start: 1, end: 5 })}
                    disabled={isGenerating}
                    className="w-full px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Butterflies (1-5)
                  </button>
                  <button
                    onClick={() => setPageRange({ start: 6, end: 10 })}
                    disabled={isGenerating}
                    className="w-full px-3 py-2 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Flowers (6-10)
                  </button>
                  <button
                    onClick={() => setPageRange({ start: 1, end: 30 })}
                    disabled={isGenerating}
                    className="w-full px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    All Pages (1-30)
                  </button>
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={startGeneration}
                disabled={isGenerating}
                className="w-full py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-bold rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="animate-spin" size={20} />
                    Generating...
                  </>
                ) : (
                  <>
                    <Play size={20} />
                    Start Generation
                  </>
                )}
              </button>

              {/* Status Summary */}
              {status && (
                <div className="mt-8 pt-8 border-t border-gray-200">
                  <h3 className="font-semibold text-gray-800 mb-4">Status</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Progress:</span>
                      <span className="font-semibold">{status.progress}/{status.total}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between">
                      <span className="text-green-600 flex items-center gap-1">
                        <CheckCircle size={16} />
                        {successCount} Success
                      </span>
                      <span className="text-red-600 flex items-center gap-1">
                        <AlertCircle size={16} />
                        {failedCount} Failed
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Elapsed:</span>
                      <span className="font-semibold">{status.elapsed}s</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Results Grid */}
          <div className="lg:col-span-2">
            {status && status.results.length > 0 ? (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                  <BarChart3 size={28} />
                  Generated Pages
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {status.results.map((result) => (
                    <div
                      key={result.page}
                      className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                    >
                      {result.url ? (
                        <>
                          <img
                            src={result.url}
                            alt={`Page ${result.page}`}
                            className="w-full h-40 object-cover"
                          />
                          <div className="p-3">
                            <p className="font-semibold text-sm text-gray-800">Page {result.page}</p>
                            <p className="text-xs text-gray-600">{result.title}</p>
                            <div className="mt-3">
                              <a
                                href={result.url}
                                download
                                className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-xs font-medium"
                              >
                                <Download size={14} />
                                Download
                              </a>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-40 bg-gray-100 flex items-center justify-center">
                          <RefreshCw className="animate-spin text-gray-400" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {status.status === 'completed' && (
                  <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-lg">
                    <h3 className="font-bold text-green-900 mb-2">✓ Generation Complete!</h3>
                    <p className="text-green-800">
                      Successfully generated {successCount} pages {failedCount > 0 ? `(${failedCount} failed)` : ''}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Ready to Generate</h3>
                <p className="text-gray-600 mb-6">Configure your settings and click "Start Generation" to begin creating your coloring book!</p>
                <img
                  src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 200'%3E%3Crect fill='%23f3f4f6' width='300' height='200'/%3E%3Ctext x='150' y='100' font-size='40' text-anchor='middle' fill='%239ca3af'%3E🎨%3C/text%3E%3C/svg%3E"
                  alt="Ready"
                  className="w-32 h-32 mx-auto opacity-50"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
