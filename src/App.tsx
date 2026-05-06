import React, { useState } from 'react'

function App() {
  const [mode, setMode] = useState<'url' | 'prompt'>('url')
  const [url, setUrl] = useState('')
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [generatingMessage, setGeneratingMessage] = useState('')
  const [result, setResult] = useState<{ success: boolean; dir: string; parts: string[]; title?: string; frames?: string[]; hasFrames?: boolean; files?: string[] } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState<number | null>(null)
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0)
  const [isAutoPlay, setIsAutoPlay] = useState(true)

  const generateMessages = [
    '🔍 Content fetch kar rahe hain...',
    '✂️ Story ke parts create kar rahe hain...',
    '✨ AI magic kar rahe hain...',
    '💾 Files save kar rahe hain...',
    '🎬 Story frames generate kar rahe hain...'
  ]

  // Auto-play frames
  React.useEffect(() => {
    if (!isAutoPlay || !result?.frames || result.frames.length === 0) return;

    const interval = setInterval(() => {
      setCurrentFrameIndex((prev) => (prev + 1) % result.frames!.length);
    }, 3000); // Change frame every 3 seconds

    return () => clearInterval(interval);
  }, [isAutoPlay, result?.frames]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setResult(null)
    setCurrentFrameIndex(0)
    
    if (mode === 'url' && !url) {
      setError('Please enter a URL')
      return
    }
    if (mode === 'prompt' && !prompt) {
      setError('Please enter a prompt')
      return
    }
    
    setLoading(true)
    
    let messageIndex = 0
    const messageInterval = setInterval(() => {
      if (messageIndex < generateMessages.length) {
        setGeneratingMessage(generateMessages[messageIndex])
        messageIndex++
      }
    }, 1200)

    try {
      let endpoint = 'http://localhost:8080/create-video'
      if (mode === 'url') {
        endpoint += `?url=${encodeURIComponent(url)}`
      } else {
        endpoint += `?prompt=${encodeURIComponent(prompt)}`
      }

      const resp = await fetch(endpoint, {
        method: 'POST'
      })
      const data = await resp.json()
      clearInterval(messageInterval)
      if (!resp.ok) {
        setError(data?.error || 'Request failed')
      } else {
        setResult(data)
        setCurrentFrameIndex(0)
      }
    } catch (err: any) {
      clearInterval(messageInterval)
      setError(err?.message || 'Network error - make sure backend is running on http://localhost:8080')
    } finally {
      setLoading(false)
      setGeneratingMessage('')
    }
  }

  const copyToClipboard = (text: string, idx: number) => {
    navigator.clipboard.writeText(text)
    setCopied(idx)
    setTimeout(() => setCopied(null), 2000)
  }

  const downloadStory = () => {
    if (!result) return
    const content = `Title: ${result.title || 'Generated Story'}\n\n${result.parts.map((p, i) => `Part ${i + 1}:\n${p}`).join('\n\n')}`
    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content))
    element.setAttribute('download', `story-${result.dir}.txt`)
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <>
      <main className="min-h-screen bg-gradient-to-br from-gray-900 to-black">
        <div className="max-w-4xl mx-auto flex flex-col gap-8 px-4 py-12">
          <div className="text-center">
            <h1 className="text-5xl font-bold uppercase mb-4">
              <span className="block text-6xl">AI URL to</span>
              <span className="bg-gradient-to-br from-emerald-500 from-30% to-sky-500 bg-clip-text text-transparent text-5xl">
                Story Generator
              </span>
            </h1>
            <p className="text-gray-400 mt-4">Convert URLs into animated stories powered by Groq AI</p>
          </div>

          {/* Mode Toggle */}
          <div className="flex justify-center gap-4 max-w-xl mx-auto w-full">
            <button
              onClick={() => { setMode('url'); setError(null); setResult(null) }}
              className={`flex-1 py-3 px-6 rounded-full font-semibold transition ${
                mode === 'url'
                  ? 'bg-emerald-500 text-black'
                  : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
              }`}
            >
              🔗 From URL
            </button>
            <button
              onClick={() => { setMode('prompt'); setError(null); setResult(null) }}
              className={`flex-1 py-3 px-6 rounded-full font-semibold transition ${
                mode === 'prompt'
                  ? 'bg-sky-500 text-black'
                  : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
              }`}
            >
              ✍️ From Prompt
            </button>
          </div>

          <form className="grid gap-4 max-w-xl mx-auto w-full" onSubmit={handleSubmit}>
            {mode === 'url' ? (
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="border-2 border-emerald-500 rounded-full bg-gray-900 text-white px-6 py-3 focus:outline-none focus:border-sky-500 transition"
                type="url"
                placeholder="https://example.com"
              />
            ) : (
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="border-2 border-sky-500 rounded-lg bg-gray-900 text-white px-6 py-3 focus:outline-none focus:border-emerald-500 transition resize-none"
                placeholder="Describe the story you want... (e.g., 'A brave knight discovers an ancient treasure')"
                rows={4}
              />
            )}
            <button
              className="bg-gradient-to-r from-emerald-500 to-sky-500 hover:from-emerald-600 hover:to-sky-600 text-black font-bold px-8 py-3 rounded-full transition disabled:opacity-50"
              type="submit"
              disabled={loading}
            >
              {loading ? '⏳ Creating Story...' : '✨ Generate Story'}
            </button>
          </form>

          {error && (
            <div className="max-w-xl mx-auto w-full bg-red-900/30 border border-red-500 text-red-200 px-6 py-4 rounded-lg">
              <p className="font-semibold">Error</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          )}

          {result && (
            <div className="max-w-4xl mx-auto w-full bg-gray-800 border border-emerald-500/50 rounded-lg p-8">
              <h2 className="text-2xl font-bold text-emerald-400 mb-6">✅ Story Generated!</h2>
              
              {/* Slideshow/Gallery Section */}
              {result.hasFrames && result.frames && result.frames.length > 0 && (
                <div className="mb-8">
                  <div className="bg-black rounded-lg overflow-hidden border border-sky-500/30 aspect-video flex items-center justify-center">
                    <img 
                      src={result.frames[currentFrameIndex]} 
                      alt={`Frame ${currentFrameIndex + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  {/* Slideshow Controls */}
                  <div className="mt-4 flex items-center justify-between gap-4">
                    <button
                      onClick={() => setCurrentFrameIndex((prev) => prev === 0 ? result.frames!.length - 1 : prev - 1)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                    >
                      ⬅️ Previous
                    </button>
                    
                    <div className="flex-1 text-center">
                      <button
                        onClick={() => setIsAutoPlay(!isAutoPlay)}
                        className={`px-6 py-2 rounded-lg transition font-semibold ${isAutoPlay ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-gray-600 hover:bg-gray-700'} text-white`}
                      >
                        {isAutoPlay ? '⏸️ Pause' : '▶️ Play'}
                      </button>
                      <p className="text-xs text-gray-400 mt-2">Frame {currentFrameIndex + 1} of {result.frames.length}</p>
                    </div>
                    
                    <button
                      onClick={() => setCurrentFrameIndex((prev) => (prev + 1) % result.frames!.length)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                    >
                      Next ➡️
                    </button>
                  </div>

                  {/* Frame Thumbnails */}
                  <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                    {result.frames.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentFrameIndex(idx)}
                        className={`flex-shrink-0 h-16 w-20 rounded border-2 overflow-hidden transition ${
                          idx === currentFrameIndex ? 'border-emerald-400' : 'border-gray-600'
                        }`}
                      >
                        <img src={result.frames![idx]} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!result.hasFrames && (
                <div className="mb-8 bg-gray-900 border border-yellow-500/30 rounded-lg p-4">
                  <p className="text-yellow-400 text-sm">⚠️ Story frames are being generated. Text version is ready below!</p>
                </div>
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                {result.parts.map((part, idx) => (
                  <div key={idx} className="bg-gray-900 border border-sky-500/50 rounded-lg p-6 cursor-pointer hover:border-sky-400 transition" onClick={() => copyToClipboard(part, idx)}>
                    <h3 className="text-sky-400 font-bold mb-3">Part {idx + 1}</h3>
                    <p className="text-gray-200 text-sm leading-relaxed">{part}</p>
                    <p className="text-xs text-gray-500 mt-3">{copied === idx ? '✓ Copied!' : '👆 Click to copy'}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 mb-6">
                <button
                  onClick={downloadStory}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-lg transition"
                >
                  ⬇️ Download Story
                </button>
              </div>

              <div className="pt-6 border-t border-gray-700">
                <p className="text-gray-400 text-sm">
                  📁 Story ID: <span className="text-emerald-400 font-mono">{result.dir}</span>
                </p>
                <p className="text-gray-400 text-sm mt-2">
                  📄 Files saved: {result.files?.join(', ') || 'N/A'}
                </p>
                <button
                  onClick={() => {setUrl(''); setPrompt(''); setResult(null); setError(null); setCurrentFrameIndex(0)}}
                  className="mt-4 text-emerald-400 hover:text-emerald-300 text-sm font-semibold"
                >
                  ← Generate Another Story
                </button>
              </div>
            </div>
          )}

          {!result && !error && !loading && (
            <div className="max-w-4xl mx-auto w-full text-center text-gray-500 py-12">
              <p className="text-lg">
                {mode === 'url' 
                  ? 'Enter a URL above to get started' 
                  : 'Write a prompt above to create your story'}
              </p>
              <p className="text-sm mt-2">
                {mode === 'url'
                  ? "We'll create a short, clean story from any webpage"
                  : "We'll generate an engaging 3-part story and create animated frames"}
              </p>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

export default App
