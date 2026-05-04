import { useState, useRef, useEffect, memo } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'

const ROWS_COUNT = 10000
const BATCH_SIZE = 50
const UPDATE_INTERVAL = 2000
const ROW_HEIGHT = 48

const STATUS_OPTIONS = ['Active', 'Inactive', 'Pending', 'Closed', 'At Risk']
const STATUS_COLORS = {
  'Active': 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
  'Inactive': 'bg-gray-500/10 text-gray-400 border border-gray-500/20',
  'Pending': 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  'Closed': 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
  'At Risk': 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
}

const generateRows = (count) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    company: `Company ${i + 1} Inc.`,
    email: `user${i + 1}@company${i + 1}.com`,
    status: STATUS_OPTIONS[Math.floor(Math.random() * STATUS_OPTIONS.length)],
    revenue: Math.floor(Math.random() * 1000000),
  }))

// Memoized row to prevent massive re-renders
const VirtualRow = memo(({ row, virtualRow }) => {
  return (
    <div
      className="absolute top-0 left-0 w-full flex items-center px-6 border-b border-gray-800/60 hover:bg-gray-800/30 transition-colors"
      style={{
        height: `${virtualRow.size}px`,
        transform: `translateY(${virtualRow.start}px)`,
      }}
    >
      <div className="w-20 text-sm text-gray-500 font-mono">{row.id}</div>
      <div className="flex-1 text-sm font-medium text-gray-200 truncate">{row.company}</div>
      <div className="w-64 text-sm text-gray-400 truncate">{row.email}</div>
      <div className="w-36">
        <span className={`inline-flex px-2.5 py-1 text-[11px] font-semibold rounded-full uppercase tracking-wider ${STATUS_COLORS[row.status]}`}>
          {row.status}
        </span>
      </div>
      <div className="w-32 text-sm text-right font-mono text-gray-300">
        ${row.revenue.toLocaleString('en-US')}
      </div>
    </div>
  )
}, (prev, next) => prev.row.status === next.row.status && prev.virtualRow.start === next.virtualRow.start)

export default function App() {
  const [rows, setRows] = useState(() => generateRows(ROWS_COUNT))
  const [logs, setLogs] = useState([])
  const [updateCount, setUpdateCount] = useState(0)
  
  const parentRef = useRef(null)
  const logEndRef = useRef(null)

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  })

  // Stress Engine: AI concurrency mutating state
  useEffect(() => {
    const interval = setInterval(() => {
      const indicesToUpdate = new Set()
      while (indicesToUpdate.size < BATCH_SIZE) {
        indicesToUpdate.add(Math.floor(Math.random() * ROWS_COUNT))
      }
      
      const newStatus = STATUS_OPTIONS[Math.floor(Math.random() * STATUS_OPTIONS.length)]
      const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false, fractionalSecondDigits: 2 })

      setRows(prev => prev.map((row, i) => 
        indicesToUpdate.has(i) ? { ...row, status: newStatus } : row
      ))

      setLogs(prev => [...prev.slice(-15), `[${timestamp}] AI updated ${BATCH_SIZE} records to: ${newStatus}`])
      setUpdateCount(c => c + 1)
    }, UPDATE_INTERVAL)

    return () => clearInterval(interval)
  }, [])

  // Log auto-scroll
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  const virtualItems = virtualizer.getVirtualItems()

  return (
    <div className="flex h-screen w-screen bg-[#030712] text-gray-100 font-sans overflow-hidden">
      
      {/* 70% Left Side: Data Grid */}
      <div className="w-[70%] h-full flex flex-col">
        {/* Table Header */}
        <div className="px-6 py-5 border-b border-gray-800 bg-[#030712] z-10 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-white">item Native CRM</h1>
            <p className="text-xs text-gray-500 mt-1">
              Rendering {ROWS_COUNT.toLocaleString('en-US')} nodes in real-time
            </p>
          </div>
          {/* Badge removed. The Chrome FPS meter will do the talking. */}
        </div>

        {/* Columns */}
        <div className="flex px-6 py-3 border-b border-gray-800 bg-gray-900/50 text-xs font-semibold text-gray-400 uppercase tracking-wider">
          <div className="w-20">ID</div>
          <div className="flex-1">Company</div>
          <div className="w-64">Contact</div>
          <div className="w-36">Status</div>
          <div className="w-32 text-right">Revenue</div>
        </div>

        {/* Virtualized Container */}
        <div ref={parentRef} className="flex-1 overflow-auto bg-[#030712]">
          <div
            className="w-full relative"
            style={{ height: `${virtualizer.getTotalSize()}px` }}
          >
            {virtualItems.map((virtualRow) => (
              <VirtualRow 
                key={virtualRow.key} 
                row={rows[virtualRow.index]} 
                virtualRow={virtualRow} 
              />
            ))}
          </div>
        </div>
      </div>

      {/* 30% Right Side: AI Copilot */}
      <div className="w-[30%] h-full bg-[#0a0f1c] border-l border-gray-800 flex flex-col">
        <div className="px-6 py-5 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)] animate-ping absolute"></div>
            <div className="w-2 h-2 rounded-full bg-indigo-500 relative"></div>
            <h2 className="text-base font-semibold text-indigo-100">AI Copilot Core</h2>
          </div>
          <p className="text-xs text-indigo-400/60 mt-1 flex justify-between">
            <span>DOM Latency: ~0.1ms</span>
            <span className="font-mono text-indigo-300">{updateCount} cycles</span>
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 font-mono text-[11px] leading-relaxed space-y-2">
          {logs.length === 0 ? (
            <p className="text-gray-600">Initializing intelligence engine...</p>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="text-indigo-300/80 border-l border-indigo-500/30 pl-3 py-0.5">
                {log}
              </div>
            ))
          )}
          <div ref={logEndRef} />
        </div>

        <div className="p-4 bg-[#050811] border-t border-gray-800">
           <div className="flex justify-between items-center text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-2">
             <span>Batch Size</span>
             <span className="text-gray-300">{BATCH_SIZE} Leads</span>
           </div>
           <div className="flex justify-between items-center text-[10px] text-gray-500 uppercase tracking-widest font-semibold">
             <span>Mutation Interval</span>
             <span className="text-gray-300">{UPDATE_INTERVAL}ms</span>
           </div>
        </div>
      </div>

    </div>
  )
}