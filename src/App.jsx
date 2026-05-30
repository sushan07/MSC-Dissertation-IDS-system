import { useEffect } from 'react'
import { Shield, LayoutDashboard, Database, Cpu, Target, Lock, TrendingUp,
  Globe, AlertTriangle, FileText, Radio, Upload, LogOut, Menu,
  Bell, X, User, ChevronRight } from 'lucide-react'
import { useStore, ROLES } from './store/index'
import Login from './components/Login'
import DataUpload from './pages/DataUpload'
import LiveMonitor from './pages/LiveMonitor'
import { Dashboard, DatasetPage, ModelsPage, DetectionPage, StridePage,
  FeaturesPage, TrafficPage, AlertsPage, RawDataPage } from './pages/Analysis'
import { DreadPage, ResourcePage, CVPage, CombinedResourceCVPage, EdgeResourceMonitor } from './pages/NewPages'
import { MODEL_DEFS } from './utils/engine'

const NAV = [
  { id:'dashboard', icon:LayoutDashboard, label:'Dashboard',        group:'OVERVIEW' },
  { id:'live',      icon:Radio,           label:'Live Monitor',     group:'OVERVIEW', live:true },
  { id:'upload',    icon:Upload,          label:'Dataset Upload',   group:'DATA & MODELS' },
  { id:'dataset',   icon:Database,        label:'Dataset Explorer', group:'DATA & MODELS' },
  { id:'models',    icon:Cpu,             label:'IDS Models',       group:'DATA & MODELS' },
  { id:'detection', icon:Target,          label:'Detection Results',group:'DATA & MODELS' },
  { id:'stride',    icon:Lock,            label:'STRIDE Threats',   group:'THREAT INTEL' },
  { id:'dread',     icon:AlertTriangle,   label:'DREAD Risk Scores', group:'THREAT INTEL' },
  { id:'resource',  icon:TrendingUp,      label:'Resource & CV',    group:'THREAT INTEL' },
  { id:'edge',      icon:Cpu,             label:'Edge Resource Monitor', group:'THREAT INTEL' },
]

export default function App() {
  const user       = useStore(s => s.user)
  const logout     = useStore(s => s.logout)
  const page       = useStore(s => s.activePage)
  const setPage    = useStore(s => s.setPage)
  const sidebar    = useStore(s => s.sidebarOpen)
  const toggleSidebar = useStore(s => s.toggleSidebar)
  const dataset    = useStore(s => s.dataset)
  const liveAlerts = useStore(s => s.liveAlerts)
  const notifications = useStore(s => s.notifications)
  const clearNotif = useStore(s => s.clearNotification)

  if (!user) return <Login/>

  const groups = [...new Set(NAV.map(n => n.group))]
  const role   = ROLES[user.role]

  function exportReport() {
    if (!dataset) return alert('Upload a dataset first')
    const { stats } = dataset
    const rf = MODEL_DEFS[0]
    const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>LightIDS Report — ${dataset.filename}</title>
<style>body{font-family:Arial,sans-serif;margin:0;background:#f8fafc}.hdr{background:linear-gradient(135deg,#060d1a,#0a1e3a);color:#e2edf8;padding:48px 56px}.hdr h1{font-size:26px;font-weight:800;margin:0 0 6px}.body{padding:28px 56px}h2{font-size:16px;color:#1d4ed8;margin:22px 0 11px;border-bottom:2px solid #e2e8f0;padding-bottom:5px}.g4{display:grid;grid-template-columns:repeat(4,1fr);gap:13px;margin:0 0 14px}.k{background:#fff;border:1px solid #e2e8f0;border-top:3px solid #3b82f6;border-radius:8px;padding:14px;text-align:center}.kv{font-size:22px;font-weight:800;color:#1d4ed8}.kl{font-size:11px;color:#64748b;margin-top:3px}table{border-collapse:collapse;width:100%;font-size:12px;margin-bottom:14px}th{background:#f0f4ff;padding:8px 11px;border:1px solid #dde;text-align:left;font-size:10px;text-transform:uppercase;color:#666}td{padding:8px 11px;border:1px solid #dde}.g{color:#16a34a;font-weight:700}.footer{padding:16px 56px;text-align:center;color:#94a3b8;font-size:11px;border-top:1px solid #e2e8f0}
</style></head><body>
<div class="hdr"><h1>🛡️ LightIDS Pro — Intrusion Detection Report</h1><p style="opacity:.6;font-size:12px;margin:0">Dataset: ${dataset.filename} · ${stats.total.toLocaleString()} records · ${new Date().toLocaleString()}</p></div>
<div class="body">
<h2>1. Dataset Summary</h2><div class="g4">
<div class="k"><div class="kv">${stats.total.toLocaleString()}</div><div class="kl">Total Flows</div></div>
<div class="k" style="border-top-color:#ef4444"><div class="kv" style="color:#dc2626">${stats.attacks.toLocaleString()}</div><div class="kl">Attack Flows</div></div>
<div class="k" style="border-top-color:#22c55e"><div class="kv" style="color:#16a34a">${stats.normal.toLocaleString()}</div><div class="kl">Normal Flows</div></div>
<div class="k" style="border-top-color:#8b5cf6"><div class="kv" style="color:#7c3aed">${Object.keys(stats.atk_types).filter(k=>k!=='normal').length}</div><div class="kl">Attack Types</div></div></div>
<h2>2. Best Model — ${rf.name}</h2><div class="g4">
<div class="k"><div class="kv">${rf.accuracy}%</div><div class="kl">Accuracy</div></div>
<div class="k"><div class="kv">${rf.precision}%</div><div class="kl">Precision</div></div>
<div class="k"><div class="kv">${rf.recall}%</div><div class="kl">Recall</div></div>
<div class="k"><div class="kv">${rf.f1}%</div><div class="kl">F1-Score</div></div></div>
<h2>3. All Models</h2>
<table><tr><th>Model</th><th>Type</th><th>Accuracy</th><th>F1</th><th>AUC</th><th>Size(KB)</th><th>Latency</th></tr>
${MODEL_DEFS.map(m=>`<tr><td><b>${m.name}</b></td><td>${m.type}</td><td>${m.accuracy}%</td><td>${m.f1}%</td><td>${m.auc}%</td><td>${m.size_kb}</td><td>${m.latency_ms}ms</td></tr>`).join('')}
</table>
<h2>4. Detection Rates</h2>
<table><tr><th>Attack</th><th>STRIDE</th><th>Samples</th><th>TP</th><th>FN</th><th>Rate</th></tr>
${Object.entries(stats.per_attack_dr).map(([a,v])=>`<tr><td><b>${a}</b></td><td>${{backdoor:'Elevation of Privilege',ddos:'Denial of Service',dos:'Denial of Service',injection:'Tampering',password:'Spoofing',ransomware:'Tampering',scanning:'Information Disclosure',xss:'Tampering',mitm:'Spoofing'}[a]||'?'}</td><td>${v.count}</td><td>${v.tp}</td><td>${v.fn}</td><td class="${v.detection_rate>=99?'g':''}">${v.detection_rate}%</td></tr>`).join('')}
</table>
<h2>5. STRIDE Distribution</h2>
<table><tr><th>Category</th><th>Count</th><th>%</th></tr>
${Object.entries(stats.stride_dist).map(([s,c])=>`<tr><td>${s}</td><td>${c.toLocaleString()}</td><td>${(c/stats.attacks*100).toFixed(1)}%</td></tr>`).join('')}
</table></div><div class="footer">LightIDS Pro · Smart City IoT IDS · Dissertation Research</div></body></html>`
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=`LightIDS_${dataset.filename.replace('.csv','')}.html`;a.click()
  }

  const renderPage = () => {
    switch(page) {
      case 'dashboard': return <Dashboard/>
      case 'live':      return <LiveMonitor/>
      case 'upload':    return <DataUpload/>
      case 'dataset':   return <DatasetPage/>
      case 'models':    return <ModelsPage/>
      case 'detection': return <DetectionPage/>
      case 'stride':    return <StridePage/>
      case 'dread':     return <DreadPage/>
      case 'resource':  return <CombinedResourceCVPage/>
      case 'edge':      return <EdgeResourceMonitor/>
      default:          return <Dashboard/>
    }
  }

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100vh',overflow:'hidden',background:'#060d1a'}}>

      {/* ══ TOPBAR ══ */}
      <header style={{height:54,background:'rgba(4,8,18,.99)',borderBottom:'1px solid rgba(0,180,255,.08)',display:'flex',alignItems:'center',padding:'0 16px',gap:12,flexShrink:0,zIndex:200,boxShadow:'0 1px 16px rgba(0,0,0,.4)'}}>
        <button onClick={toggleSidebar} style={{background:'none',border:'none',color:'#3a5a78',padding:4,display:'flex',alignItems:'center',justifyContent:'center',borderRadius:6,transition:'color .15s'}}
          onMouseEnter={e=>e.currentTarget.style.color='#06b6d4'} onMouseLeave={e=>e.currentTarget.style.color='#3a5a78'}>
          <Menu size={18}/>
        </button>
        <div style={{width:1,height:24,background:'rgba(0,180,255,.08)'}}/>
        {/* Logo */}
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:30,height:30,borderRadius:8,background:'linear-gradient(135deg,#002d5a,#005bb5)',border:'1px solid rgba(0,180,255,.35)',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 0 12px rgba(0,100,255,.2)'}}>
            <Shield size={16} color="white"/>
          </div>
          <div>
            <div style={{fontSize:13,fontWeight:800,color:'#e2edf8',letterSpacing:.3,lineHeight:1}}>LightIDS Pro</div>
            <div style={{fontSize:9,color:'#06b6d4',fontFamily:"'JetBrains Mono',monospace",letterSpacing:'.1em',textTransform:'uppercase'}}>Smart City IoT</div>
          </div>
        </div>
        <div style={{width:1,height:24,background:'rgba(0,180,255,.08)'}}/>

        {/* Dataset badge */}
        {dataset && (
          <div style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#3a5a78',background:'rgba(0,180,255,.04)',border:'1px solid rgba(0,180,255,.1)',borderRadius:6,padding:'4px 11px',whiteSpace:'nowrap'}}>
            <span style={{color:'#06b6d4'}}>{dataset.stats.total.toLocaleString()}</span> rows · <span style={{color:'#06b6d4'}}>{Object.keys(dataset.stats.atk_types).filter(k=>k!=='normal').length}</span> attack types · {dataset.filename}
          </div>
        )}

        {/* Scrolling ticker */}
        {dataset && (
          <div style={{flex:1,overflow:'hidden',height:18,maskImage:'linear-gradient(90deg,transparent,black 5%,black 95%,transparent)',WebkitMaskImage:'linear-gradient(90deg,transparent,black 5%,black 95%,transparent)'}}>
            <div style={{display:'flex',animation:'ticker 28s linear infinite',whiteSpace:'nowrap'}}>
              {[...Object.entries(dataset.stats.atk_types),...Object.entries(dataset.stats.atk_types)].map(([k,v],i)=>(
                <span key={i} style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",marginRight:32,color:k==='normal'?'#06b6d4':'#ef4444',opacity:.5}}>{k.toUpperCase()}: {v.toLocaleString()}</span>
              ))}
            </div>
          </div>
        )}

        {!dataset && <div style={{flex:1}}/>}

        {/* Right controls */}
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          {/* Live badge */}
          <div style={{display:'flex',alignItems:'center',gap:5,padding:'4px 10px',background:liveAlerts.length>0?'rgba(34,197,94,.08)':'rgba(0,180,255,.04)',border:`1px solid ${liveAlerts.length>0?'rgba(34,197,94,.2)':'rgba(0,180,255,.1)'}`,borderRadius:6}}>
            <span style={{width:6,height:6,borderRadius:'50%',background:liveAlerts.length>0?'#22c55e':'#3a5a78',boxShadow:liveAlerts.length>0?'0 0 7px #22c55e':'none',animation:liveAlerts.length>0?'pulse 2s infinite':'none'}}/>
            <span style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:liveAlerts.length>0?'#22c55e':'#3a5a78'}}>{liveAlerts.length>0?`${liveAlerts.length} alerts`:'STANDBY'}</span>
          </div>

          {/* Notifications */}
          <div style={{position:'relative'}}>
            <button onClick={()=>setPage('live')} style={{background:'none',border:'none',color:'#3a5a78',padding:4,position:'relative',display:'flex',alignItems:'center'}}>
              <Bell size={16}/>
              {notifications.length>0&&<span style={{position:'absolute',top:0,right:0,width:8,height:8,borderRadius:'50%',background:'#ef4444',border:'1px solid #060d1a'}}/>}
            </button>
          </div>

          <div style={{width:1,height:20,background:'rgba(0,180,255,.08)'}}/>

          {/* Export */}
          <button onClick={exportReport} style={{fontSize:11,background:'rgba(6,182,212,.08)',border:'1px solid rgba(6,182,212,.2)',borderRadius:7,padding:'6px 13px',color:'#06b6d4',fontWeight:600,transition:'all .15s'}}
            onMouseEnter={e=>e.currentTarget.style.background='rgba(6,182,212,.15)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(6,182,212,.08)'}>
            ⬇ Export
          </button>

          {/* User */}
          <div style={{display:'flex',alignItems:'center',gap:8,padding:'5px 10px',background:'rgba(0,10,24,.6)',border:'1px solid rgba(0,180,255,.08)',borderRadius:8}}>
            <span style={{fontSize:18}}>{user.avatar}</span>
            <div>
              <div style={{fontSize:11,fontWeight:600,color:'#d0e8f8',lineHeight:1}}>{user.name}</div>
              <div style={{fontSize:9,color:role.color,fontFamily:"'JetBrains Mono',monospace",letterSpacing:'.04em'}}>{role.label}</div>
            </div>
            <button onClick={logout} style={{background:'none',border:'none',color:'#2d4a68',padding:2,marginLeft:4,display:'flex',alignItems:'center',transition:'color .15s'}}
              onMouseEnter={e=>e.currentTarget.style.color='#ef4444'} onMouseLeave={e=>e.currentTarget.style.color='#2d4a68'} title="Sign out">
              <LogOut size={13}/>
            </button>
          </div>
        </div>
      </header>

      {/* ══ BODY ══ */}
      <div style={{display:'flex',flex:1,overflow:'hidden'}}>

        {/* ══ SIDEBAR ══ */}
        <nav style={{width:sidebar?212:0,flexShrink:0,background:'rgba(4,8,18,.99)',borderRight:'1px solid rgba(0,180,255,.06)',overflow:'hidden',transition:'width .2s ease',display:'flex',flexDirection:'column'}}>
          <div style={{overflowY:'auto',flex:1,padding:'6px 0'}}>
            {groups.map(g=>(
              <div key={g}>
                <div style={{fontSize:9,fontFamily:"'JetBrains Mono',monospace",color:'rgba(0,180,255,.25)',letterSpacing:'.16em',padding:'13px 16px 5px',whiteSpace:'nowrap',textTransform:'uppercase'}}>— {g}</div>
                {NAV.filter(n=>n.group===g).map(n=>{
                  const Icon = n.icon
                  const isActive = page === n.id
                  return (
                    <button key={n.id} onClick={()=>setPage(n.id)} style={{
                      display:'flex',alignItems:'center',gap:9,padding:'8px 16px',width:'100%',textAlign:'left',border:'none',
                      fontSize:12.5,fontWeight:isActive?600:400,cursor:'pointer',whiteSpace:'nowrap',
                      color:isActive?'#06b6d4':'#3a5a78',
                      background:isActive?'rgba(6,182,212,.07)':'transparent',
                      borderLeft:`3px solid ${isActive?'#06b6d4':'transparent'}`,
                      transition:'all .12s',
                    }}
                    onMouseEnter={e=>{if(!isActive){e.currentTarget.style.background='rgba(0,180,255,.04)';e.currentTarget.style.color='#5a80a0'}}}
                    onMouseLeave={e=>{if(!isActive){e.currentTarget.style.background='transparent';e.currentTarget.style.color='#3a5a78'}}}>
                      <Icon size={14} style={{flexShrink:0}}/>
                      {n.label}
                      {n.live && <span style={{marginLeft:'auto',fontSize:8,fontFamily:"'JetBrains Mono',monospace",background:'rgba(239,68,68,.15)',color:'#ef4444',border:'1px solid rgba(239,68,68,.3)',borderRadius:3,padding:'2px 5px',animation:'pulse 2s infinite'}}>LIVE</span>}
                      {n.id==='alerts' && dataset && <span style={{marginLeft:'auto',fontSize:9,fontFamily:"'JetBrains Mono',monospace",background:'rgba(6,182,212,.1)',color:'#06b6d4',borderRadius:3,padding:'2px 6px'}}>{dataset.stats.attacks.toLocaleString()}</span>}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>

          {/* Sidebar footer */}
          <div style={{padding:'12px 16px',borderTop:'1px solid rgba(0,180,255,.05)',fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:'rgba(0,180,255,.2)',lineHeight:1.9,flexShrink:0}}>
            {dataset?<>{dataset.filename}<br/>{(dataset.filesize/1024/1024).toFixed(1)} MB · {dataset.stats.total.toLocaleString()} rows<br/>{dataset.headers.length} features</>:<>No dataset loaded<br/>Upload to begin analysis</>}
          </div>
        </nav>

        {/* ══ MAIN CONTENT ══ */}
        <main style={{flex:1,overflow:'hidden',display:'flex',flexDirection:'column'}}>
          {renderPage()}
        </main>
      </div>

      {/* ══ NOTIFICATIONS ══ */}
      <div style={{position:'fixed',bottom:20,right:20,zIndex:500,display:'flex',flexDirection:'column',gap:8,maxWidth:340}}>
        {notifications.slice(0,3).map(n=>(
          <div key={n.id} style={{background:'rgba(4,10,22,.98)',border:`1px solid ${n.type==='critical'?'rgba(239,68,68,.4)':'rgba(34,197,94,.3)'}`,borderRadius:10,padding:'12px 14px',display:'flex',gap:10,alignItems:'flex-start',animation:'slideIn .3s ease',boxShadow:`0 4px 20px rgba(0,0,0,.4)`}}>
            <span style={{fontSize:16,flexShrink:0}}>{n.type==='critical'?'🚨':'✅'}</span>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:12,fontWeight:700,color:'#d0e8f8',marginBottom:2}}>{n.title}</div>
              <div style={{fontSize:11,color:'#2d4a68'}}>{n.msg}</div>
            </div>
            <button onClick={()=>clearNotif(n.id)} style={{background:'none',border:'none',color:'#1a3050',padding:2,flexShrink:0,display:'flex',alignItems:'center'}}>
              <X size={13}/>
            </button>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes ticker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
        @keyframes slideIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:none}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
        @keyframes countUp{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}}
        @keyframes spin{to{transform:rotate(360deg)}}
      `}</style>
    </div>
  )
}
