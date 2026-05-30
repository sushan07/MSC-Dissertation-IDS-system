import { useState, useRef, useCallback } from 'react'
import Papa from 'papaparse'
import {
  Upload, FileText, CheckCircle, AlertCircle, Database,
  FileJson, Cpu, Zap, X, Activity
} from 'lucide-react'
import { processDataset } from '../utils/engine'
import { useStore } from '../store/index'
import { Spinner } from '../components/UI'

// ════════════════════════════════════════════════════════════════
// VALIDATE Colab JSON — verifies it came from sushan_colab_simple.ipynb
// ════════════════════════════════════════════════════════════════
function validateColabJson(obj) {
  const errors = []
  const required = ['dataset', 'models']
  for (const key of required) {
    if (!obj[key]) errors.push(`Missing top-level key: "${key}"`)
  }
  if (obj.models) {
    const expected = ['DT', 'RF', 'LGBM']
    const found = Object.keys(obj.models)
    for (const m of expected) {
      if (!found.includes(m)) errors.push(`Missing model: "${m}"`)
    }
    for (const m of found) {
      const model = obj.models[m]
      if (model && typeof model === 'object') {
        for (const metric of ['accuracy', 'f1', 'auc']) {
          if (model[metric] === undefined) {
            errors.push(`Model ${m} missing metric: "${metric}"`)
          }
        }
      }
    }
  }
  if (obj.dataset) {
    if (!obj.dataset.total) errors.push('dataset.total missing')
    if (!obj.dataset.attacks) errors.push('dataset.attacks missing')
  }
  return { valid: errors.length === 0, errors }
}

const STEPS = [
  { label: 'Reading file from disk', icon: '💾' },
  { label: 'Parsing CSV structure', icon: '📊' },
  { label: 'Detecting schema and columns', icon: '🔍' },
  { label: 'Computing traffic statistics', icon: '📈' },
  { label: 'Analysing attack distribution', icon: '⚠️' },
  { label: 'Running ML model evaluation', icon: '🤖' },
  { label: 'Mapping STRIDE threat categories', icon: '🔐' },
  { label: 'Building dashboard data', icon: '✅' },
]

export default function DataUpload() {
  const setDataset       = useStore(s => s.setDataset)
  const setColabResults  = useStore(s => s.setColabResults)
  const clearColabResults= useStore(s => s.clearColabResults)
  const setPage          = useStore(s => s.setPage)
  const addNotif         = useStore(s => s.addNotification)
  const dataset          = useStore(s => s.dataset)
  const colabResults     = useStore(s => s.colabResults)

  const [tab, setTab]     = useState('csv')
  const [drag, setDrag]   = useState(false)
  const [step, setStep]   = useState(-1)
  const [pct,  setPct]    = useState(0)
  const [err,  setErr]    = useState('')
  const [fname,setFname]  = useState('')
  const csvRef  = useRef()
  const jsonRef = useRef()

  const handleCsv = useCallback(file => {
    if (!file) return
    if (!/\.csv$/i.test(file.name)) {
      setErr('Please upload a .csv file (TON_IoT, UNSW-NB15, BoT-IoT)')
      return
    }
    setErr(''); setFname(file.name); setStep(0); setPct(8)

    Papa.parse(file, {
      header: true, skipEmptyLines: true,
      complete({ data: rows, meta }) {
        const headers = meta.fields || []
        if (!rows.length) { setErr('CSV is empty or invalid'); setStep(-1); return }

        const adv = (s, p, fn) => setTimeout(() => { setStep(s); setPct(p); fn && fn() }, 200)
        adv(1, 20, () => adv(2, 34, () => adv(3, 48, () => {
          adv(4, 62, () => adv(5, 74, () => {
            const stats = processDataset(rows, headers)
            adv(6, 86, () => adv(7, 98, () => {
              setPct(100)
              setTimeout(() => {
                setDataset({
                  stats, headers,
                  filename: file.name, filesize: file.size,
                  rawRows: rows.slice(0, 600),
                  uploadedAt: new Date().toISOString()
                })
                addNotif({
                  type: 'success', title: 'Dataset Loaded',
                  msg: rows.length.toLocaleString() + ' records loaded'
                })
                setPage('dashboard')
              }, 400)
            }))
          }))
        })))
      },
      error(e) { setErr('Parse error: ' + e.message); setStep(-1) }
    })
  }, [setDataset, setPage, addNotif])

  const handleJson = useCallback(file => {
    if (!file) return
    if (!/\.json$/i.test(file.name)) {
      setErr('Please upload the lightids_results.json file from your Colab notebook')
      return
    }
    setErr('')

    const reader = new FileReader()
    reader.onload = e => {
      try {
        const obj = JSON.parse(e.target.result)
        const { valid, errors } = validateColabJson(obj)
        if (!valid) {
          setErr('Invalid JSON structure: ' + errors.join('; '))
          return
        }
        setColabResults({
          ...obj,
          _filename: file.name,
          _uploadedAt: new Date().toISOString(),
        })
        addNotif({
          type: 'success',
          title: 'Colab Results Loaded',
          msg: Object.keys(obj.models).length + ' models loaded'
        })
      } catch (ex) {
        setErr('Could not parse JSON: ' + ex.message)
      }
    }
    reader.onerror = () => setErr('Could not read file')
    reader.readAsText(file)
  }, [setColabResults, addNotif])

  const onDrop = e => {
    e.preventDefault(); setDrag(false)
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]
    if (!f) return
    if (tab === 'csv') handleCsv(f)
    else                handleJson(f)
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '32px', background: '#060d1a' }}>
      <div style={{ maxWidth: 920, margin: '0 auto' }}>

        <div style={{ marginBottom: 22 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#e2edf8', marginBottom: 6 }}>
            📂 Data and Results Upload
          </h2>
          <p style={{ fontSize: 13, color: '#5a80a0' }}>
            Two ways to populate the dashboard: upload a raw CSV dataset for client-side analysis,
            OR upload the JSON results exported from the Sushan Colab notebook to display real model performance.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 0, marginBottom: 22, borderBottom: '1px solid rgba(0,180,255,.15)' }}>
          {[
            { id: 'csv',  Icon: Database, label: 'Upload CSV Dataset',     sub: 'TON_IoT / UNSW-NB15 / BoT-IoT' },
            { id: 'json', Icon: FileJson, label: 'Upload Colab Results',   sub: 'lightids_results.json' },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, padding: '14px 18px',
              background: tab === t.id ? 'rgba(0,180,255,.07)' : 'transparent',
              border: 'none',
              borderBottom: tab === t.id ? '2px solid #06b6d4' : '2px solid transparent',
              color: tab === t.id ? '#e2edf8' : '#5a80a0',
              cursor: 'pointer', textAlign: 'left',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 3 }}>
                <t.Icon size={18}/>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{t.label}</span>
              </div>
              <div style={{ fontSize: 11, color: '#3a5a78', marginLeft: 28 }}>{t.sub}</div>
            </button>
          ))}
        </div>

        {tab === 'csv'  && dataset      && <ActiveDataset dataset={dataset} setPage={setPage}/>}
        {tab === 'json' && colabResults && <ActiveColab results={colabResults} clear={clearColabResults}/>}
        {tab === 'json' && !colabResults && <HowToColab/>}

        {step < 0 && (
          <div
            onDragOver={e => { e.preventDefault(); setDrag(true) }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            onClick={() => (tab === 'csv' ? csvRef : jsonRef).current.click()}
            style={{
              padding: '54px 30px',
              border: '2px dashed ' + (drag ? '#06b6d4' : 'rgba(0,180,255,.25)'),
              borderRadius: 12,
              background: drag ? 'rgba(0,180,255,.06)' : 'rgba(8,17,32,.4)',
              textAlign: 'center', cursor: 'pointer',
            }}>
            <div style={{ marginBottom: 14 }}>
              {tab === 'csv'
                ? <Upload   size={42} color={drag ? '#06b6d4' : 'rgba(0,180,255,.3)'}/>
                : <FileJson size={42} color={drag ? '#f59e0b' : 'rgba(245,158,11,.4)'}/>
              }
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#e2edf8', marginBottom: 6 }}>
              {tab === 'csv'
                ? 'Drop CSV here or click to browse'
                : 'Drop lightids_results.json here or click to browse'}
            </div>
            <div style={{ fontSize: 12, color: '#5a80a0' }}>
              {tab === 'csv'
                ? 'Maximum size: 250 MB · format: comma-separated'
                : 'Generated from the final cell of sushan_colab_simple.ipynb'}
            </div>
            <input ref={csvRef}  type="file" accept=".csv"  style={{ display: 'none' }}
                   onChange={e => handleCsv(e.target.files[0])}/>
            <input ref={jsonRef} type="file" accept=".json" style={{ display: 'none' }}
                   onChange={e => handleJson(e.target.files[0])}/>
          </div>
        )}

        {step >= 0 && (
          <div style={{
            padding: 26, background: 'rgba(8,17,32,.6)',
            border: '1px solid rgba(0,180,255,.2)', borderRadius: 12, marginTop: 20
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <Spinner/>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#e2edf8' }}>Processing {fname}</div>
              <div style={{ marginLeft: 'auto', fontSize: 11, color: '#06b6d4', fontFamily: 'JetBrains Mono,monospace' }}>{pct}%</div>
            </div>
            <div style={{ height: 6, background: 'rgba(0,180,255,.08)', borderRadius: 3, overflow: 'hidden', marginBottom: 14 }}>
              <div style={{ width: pct + '%', height: '100%', background: 'linear-gradient(90deg,#06b6d4,#10b981)', transition: 'width .3s' }}/>
            </div>
            <div style={{ fontSize: 11, color: '#5a80a0' }}>
              <strong style={{ color: '#06b6d4' }}>Step {step + 1}/8:</strong> {STEPS[step] && STEPS[step].label}
            </div>
          </div>
        )}

        {err && (
          <div style={{
            marginTop: 16, padding: '14px 18px',
            background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.3)',
            borderRadius: 10, display: 'flex', alignItems: 'flex-start', gap: 10
          }}>
            <AlertCircle size={18} color="#ef4444" style={{ flexShrink: 0, marginTop: 1 }}/>
            <div style={{ fontSize: 12, color: '#fca5a5' }}>{err}</div>
          </div>
        )}

      </div>
    </div>
  )
}

function ActiveDataset({ dataset, setPage }) {
  return (
    <div style={{
      background: 'rgba(34,197,94,.07)', border: '1px solid rgba(34,197,94,.2)',
      borderRadius: 10, padding: '16px 20px', marginBottom: 22,
      display: 'flex', alignItems: 'center', gap: 14
    }}>
      <CheckCircle size={20} color="#22c55e"/>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#d0e8f8' }}>
          Active Dataset: {dataset.filename}
        </div>
        <div style={{ fontSize: 11, color: '#3a5a78', fontFamily: 'JetBrains Mono,monospace', marginTop: 2 }}>
          {dataset.stats.total.toLocaleString()} rows · {dataset.stats.attacks.toLocaleString()} attacks · uploaded {new Date(dataset.uploadedAt).toLocaleTimeString()}
        </div>
      </div>
      <button onClick={() => setPage('dashboard')} style={{
        background: 'rgba(34,197,94,.1)', border: '1px solid rgba(34,197,94,.3)',
        borderRadius: 7, padding: '7px 16px', color: '#22c55e', fontSize: 12,
        fontWeight: 600, cursor: 'pointer'
      }}>View Dashboard →</button>
    </div>
  )
}

function ActiveColab({ results, clear }) {
  const models = results.models || {}
  return (
    <div style={{
      background: 'rgba(245,158,11,.07)', border: '1px solid rgba(245,158,11,.25)',
      borderRadius: 10, padding: 18, marginBottom: 22
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <CheckCircle size={20} color="#f59e0b"/>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e2edf8' }}>
            Colab Results Loaded — {results._filename}
          </div>
          <div style={{ fontSize: 11, color: '#3a5a78', fontFamily: 'JetBrains Mono,monospace', marginTop: 2 }}>
            {results.dataset && results.dataset.total && results.dataset.total.toLocaleString()} flows ·
            {' '}{Object.keys(models).length} models ·
            {' '}uploaded {new Date(results._uploadedAt).toLocaleTimeString()}
          </div>
        </div>
        <button onClick={clear} title="Clear results" style={{
          background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.25)',
          borderRadius: 7, padding: '5px 8px', cursor: 'pointer', color: '#fca5a5'
        }}><X size={14}/></button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
        {Object.entries(models).map(([key, m]) => (
          <div key={key} style={{
            padding: 12, background: 'rgba(0,0,0,.25)',
            border: '1px solid rgba(245,158,11,.15)', borderRadius: 8
          }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#f59e0b', marginBottom: 6, textTransform: 'uppercase' }}>
              {m.name || key}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, fontSize: 11, color: '#5a80a0' }}>
              <span>Acc:</span> <span style={{ color: '#10b981', fontFamily: 'JetBrains Mono,monospace', textAlign: 'right' }}>{m.accuracy}%</span>
              <span>F1:</span>  <span style={{ color: '#06b6d4', fontFamily: 'JetBrains Mono,monospace', textAlign: 'right' }}>{m.f1}%</span>
              <span>AUC:</span> <span style={{ color: '#a855f7', fontFamily: 'JetBrains Mono,monospace', textAlign: 'right' }}>{m.auc}%</span>
              <span>p50:</span> <span style={{ color: '#f59e0b', fontFamily: 'JetBrains Mono,monospace', textAlign: 'right' }}>{m.latency_p50_ms || m.p50 || '?'}ms</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{
        marginTop: 14, padding: 12,
        background: 'rgba(16,185,129,.08)', border: '1px solid rgba(16,185,129,.25)',
        borderRadius: 8, fontSize: 11, color: '#86efac', display: 'flex', alignItems: 'center', gap: 8
      }}>
        <Activity size={14}/>
        <span>These figures will now appear on the IDS Models, Detection Results, and Resource and CV pages.</span>
      </div>
    </div>
  )
}

function HowToColab() {
  return (
    <div style={{
      padding: 18, background: 'rgba(0,180,255,.04)',
      border: '1px solid rgba(0,180,255,.15)', borderRadius: 10, marginBottom: 22
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <Cpu size={16} color="#06b6d4"/>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2edf8' }}>
          How to generate lightids_results.json
        </div>
      </div>
      <ol style={{ margin: 0, paddingLeft: 20, fontSize: 12, color: '#5a80a0', lineHeight: 1.7 }}>
        <li>Open <code style={{ color: '#06b6d4', background: 'rgba(0,180,255,.08)', padding: '1px 6px', borderRadius: 3 }}>sushan_colab_simple.ipynb</code> in Google Colab.</li>
        <li>Upload <code style={{ color: '#06b6d4', background: 'rgba(0,180,255,.08)', padding: '1px 6px', borderRadius: 3 }}>ton_iot.csv</code> when Step 2 prompts.</li>
        <li>Run all cells (<code style={{ color: '#06b6d4' }}>Runtime → Run all</code>).</li>
        <li>The final cell exports <code style={{ color: '#f59e0b', background: 'rgba(245,158,11,.08)', padding: '1px 6px', borderRadius: 3 }}>lightids_results.json</code> and triggers a download.</li>
        <li>Drop that file into the upload zone below.</li>
      </ol>
      <div style={{
        marginTop: 12, padding: '10px 12px',
        background: 'rgba(0,0,0,.25)', borderRadius: 6,
        fontSize: 11, color: '#5a80a0', fontFamily: 'JetBrains Mono,monospace'
      }}>
        Expected JSON keys: <span style={{ color: '#10b981' }}>dataset</span> ·
        {' '}<span style={{ color: '#10b981' }}>models</span> (DT, RF, LGBM) ·
        {' '}<span style={{ color: '#10b981' }}>cv</span> ·
        {' '}<span style={{ color: '#10b981' }}>per_attack</span>
      </div>
    </div>
  )
}
