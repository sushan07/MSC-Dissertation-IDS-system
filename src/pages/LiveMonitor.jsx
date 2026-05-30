import { useState, useEffect, useRef, useCallback } from 'react'
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts'
import { Play, Pause, Zap, RotateCcw, Wifi, Shield } from 'lucide-react'
import { genLiveThreat, ac, SEV_COLOR, STRIDE_MAP, fmt } from '../utils/engine'
import { useStore } from '../store/index'
import { StatCard, Panel, SevBadge, IBadge, TT_STYLE, AX_STYLE, G } from '../components/UI'

export default function LiveMonitor() {
  const dataset   = useStore(s => s.dataset)
  const liveAlerts= useStore(s => s.liveAlerts)
  const addAlert  = useStore(s => s.addAlert)
  const clearAlerts= useStore(s=>s.clearAlerts)
  const addNotif  = useStore(s => s.addNotification)

  const [running, setRunning] = useState(true)
  const [speed,   setSpeed]   = useState(1800)
  const [toast,   setToast]   = useState(null)
  const [stats,   setStats]   = useState({total:0,blocked:0,critical:0,high:0,medium:0,low:0})
  const [timeline,setTL]      = useState([])
  const [atk_dist,setAtkDist] = useState({})
  const timerRef = useRef()

  const atkPool = dataset ? Object.keys(dataset.stats.atk_types).filter(k=>k!=='normal') : []

  const inject = useCallback((count=1) => {
    for(let i=0;i<count;i++){
      setTimeout(()=>{
        const t = genLiveThreat(atkPool)
        addAlert(t)
        setStats(p=>({
          total:p.total+1, blocked:p.blocked+(t.blocked?1:0),
          critical:p.critical+(t.severity==='critical'?1:0),
          high:p.high+(t.severity==='high'?1:0),
          medium:p.medium+(t.severity==='medium'?1:0),
          low:p.low+(t.severity==='low'?1:0),
        }))
        const now=new Date()
        const key=`${now.getHours().toString().padStart(2,'0')}:${String(Math.floor(now.getMinutes()/5)*5).padStart(2,'0')}`
        setTL(p=>{const a=[...p];const idx=a.findIndex(x=>x.t===key);idx>=0?a[idx]={t:key,c:a[idx].c+1}:a.push({t:key,c:1});return a.slice(-24)})
        setAtkDist(p=>({...p,[t.atk]:(p[t.atk]||0)+1}))
        if(t.severity==='critical'){
          setToast(t)
          setTimeout(()=>setToast(null),3500)
          addNotif({type:'critical',title:'Critical Threat Detected',msg:`${t.atk.toUpperCase()} from ${t.src_ip}`})
        }
      },i*60)
    }
  },[atkPool,addAlert,addNotif])

  useEffect(()=>{
    if(running){ timerRef.current=setInterval(inject,speed) }
    else clearInterval(timerRef.current)
    return()=>clearInterval(timerRef.current)
  },[running,speed,inject])

  useEffect(()=>{ inject(12) },[])

  const blockRate = stats.total>0?Math.round(stats.blocked/stats.total*100):0
  const atkBar    = Object.entries(atk_dist).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>({name:k,v}))

  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:22,flexWrap:'wrap',gap:12}}>
        <div>
          <h2 style={{fontSize:20,fontWeight:800,color:'#e2edf8',display:'flex',alignItems:'center',gap:10}}>
            <span style={{width:10,height:10,borderRadius:'50%',background:running?'#22c55e':'#ef4444',boxShadow:running?'0 0 10px #22c55e':'none',display:'inline-block',animation:running?'pulse 1.5s infinite':'none'}}/>
            Live Threat Monitor
          </h2>
          <p style={{fontSize:12,color:'#2d4a68',fontStyle:'italic',paddingLeft:20}}>Real-time IoT attack detection · edge-fog-cloud pipeline (§2.1, §2.4, §2.6)</p>
        </div>

        <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
          {/* Speed */}
          <div style={{display:'flex',gap:4,background:'rgba(0,10,24,.8)',border:'1px solid rgba(0,180,255,.1)',borderRadius:8,padding:3}}>
            {[[3000,'Slow'],[1800,'Normal'],[700,'Fast'],[250,'Burst']].map(([ms,l])=>(
              <button key={ms} onClick={()=>setSpeed(ms)} style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",padding:'5px 11px',borderRadius:5,border:'none',background:speed===ms?'rgba(6,182,212,.2)':'transparent',color:speed===ms?'#06b6d4':'#3a5a78',transition:'all .15s'}}>{l}</button>
            ))}
          </div>
          <button onClick={()=>inject(1)} style={{display:'flex',alignItems:'center',gap:6,background:'rgba(6,182,212,.1)',border:'1px solid rgba(6,182,212,.3)',borderRadius:8,padding:'8px 14px',color:'#06b6d4',fontSize:12,fontWeight:600}}>
            <Zap size={13}/> Inject
          </button>
          <button onClick={()=>inject(20)} style={{display:'flex',alignItems:'center',gap:6,background:'rgba(239,68,68,.1)',border:'1px solid rgba(239,68,68,.3)',borderRadius:8,padding:'8px 14px',color:'#ef4444',fontSize:12,fontWeight:600}}>
            <Zap size={13}/> Burst ×20
          </button>
          <button onClick={()=>setRunning(r=>!r)} style={{display:'flex',alignItems:'center',gap:6,background:running?'rgba(239,68,68,.1)':'rgba(34,197,94,.1)',border:`1px solid ${running?'rgba(239,68,68,.3)':'rgba(34,197,94,.3)'}`,borderRadius:8,padding:'8px 16px',color:running?'#ef4444':'#22c55e',fontSize:12,fontWeight:700}}>
            {running?<><Pause size={13}/>Pause</>:<><Play size={13}/>Resume</>}
          </button>
          <button onClick={()=>{clearAlerts();setStats({total:0,blocked:0,critical:0,high:0,medium:0,low:0});setTL([]);setAtkDist({})}} style={{display:'flex',alignItems:'center',gap:6,background:'rgba(0,10,24,.8)',border:'1px solid rgba(0,180,255,.1)',borderRadius:8,padding:'8px 14px',color:'#3a5a78',fontSize:12}}>
            <RotateCcw size={13}/> Reset
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:12,marginBottom:18}}>
        <StatCard icon="⚡" value={fmt(stats.total)}   label="Total Detected"  color="#06b6d4" delay={0}/>
        <StatCard icon="🔥" value={stats.critical}      label="Critical"        color="#ef4444" delay={.04}/>
        <StatCard icon="⚠️" value={stats.high}          label="High"            color="#f97316" delay={.08}/>
        <StatCard icon="🟡" value={stats.medium}        label="Medium"          color="#fbbf24" delay={.12}/>
        <StatCard icon="🟢" value={stats.low}           label="Low"             color="#22c55e" delay={.16}/>
        <StatCard icon="🛡️" value={blockRate+'%'}       label="Blocked"         color="#06b6d4" delay={.20}/>
      </div>

      <G cols="2fr 1fr" gap={14} mb={14}>
        <Panel title="Attack Timeline" sub="Detections per 5-minute slot (live)" style={{padding:0}}>
          <div style={{padding:'0 18px 16px'}}>
            <ResponsiveContainer width="100%" height={175}>
              <AreaChart data={timeline.map(x=>({time:x.t,attacks:x.c}))} margin={{top:8,right:4,bottom:0,left:0}}>
                <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#06b6d4" stopOpacity={.25}/><stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/></linearGradient></defs>
                <XAxis dataKey="time" {...AX_STYLE} interval={3}/>
                <YAxis {...AX_STYLE}/>
                <Tooltip contentStyle={TT_STYLE}/>
                <Area type="monotone" dataKey="attacks" stroke="#06b6d4" fill="url(#ag)" strokeWidth={2} dot={false}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Attack Type Mix" sub="Live breakdown" style={{padding:0}}>
          <div style={{padding:'0 18px 16px'}}>
            <ResponsiveContainer width="100%" height={175}>
              <BarChart data={atkBar} layout="vertical" margin={{top:4,right:20,bottom:0,left:60}}>
                <XAxis type="number" {...AX_STYLE}/>
                <YAxis type="category" dataKey="name" tick={{fill:'#5a80a0',fontSize:10,fontFamily:"'JetBrains Mono',monospace"}} tickLine={false} axisLine={false}/>
                <Tooltip contentStyle={TT_STYLE}/>
                <Bar dataKey="v" radius={[0,3,3,0]}>{atkBar.map((e,i)=><Cell key={i} fill={ac(e.name)+'cc'}/>)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </G>

      {/* Live feed */}
      <div style={{background:'rgba(6,12,24,.98)',border:'1px solid rgba(0,180,255,.08)',borderRadius:10,overflow:'hidden'}}>
        <div style={{padding:'12px 18px',borderBottom:'1px solid rgba(0,180,255,.06)',display:'flex',alignItems:'center',gap:10}}>
          <div style={{display:'flex',alignItems:'center',gap:6}}>
            <span style={{width:7,height:7,borderRadius:'50%',background:'#22c55e',boxShadow:'0 0 8px #22c55e',animation:'pulse 1.5s infinite'}}/>
            <span style={{fontSize:13,fontWeight:600,color:'#d0e8f8'}}>Live Alert Feed</span>
          </div>
          <span style={{marginLeft:'auto',fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:'#1a3050'}}>{liveAlerts.length} alerts</span>
        </div>
        <div style={{overflowY:'auto',maxHeight:360}}>
          <table style={{width:'100%',borderCollapse:'collapse'}}>
            <thead><tr style={{background:'rgba(0,8,20,.9)',position:'sticky',top:0,zIndex:2}}>
              {['Time','Src IP','Dst IP:Port','Proto','Attack Type','STRIDE','Severity','Bytes','Confidence','Model','Layer','Status'].map(h=>(
                <th key={h} style={{padding:'8px 12px',textAlign:'left',fontSize:9,fontWeight:700,color:'#1a3050',letterSpacing:'.1em',textTransform:'uppercase',borderBottom:'1px solid rgba(0,180,255,.06)',whiteSpace:'nowrap'}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {liveAlerts.map((t,i)=>(
                <tr key={t.id} style={{background:i===0?'rgba(6,182,212,.03)':'transparent',transition:'background .4s'}}
                  onMouseEnter={e=>e.currentTarget.style.background='rgba(0,180,255,.02)'}
                  onMouseLeave={e=>e.currentTarget.style.background=i===0?'rgba(6,182,212,.03)':'transparent'}>
                  <td style={{padding:'7px 12px',fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:'#1a3050',whiteSpace:'nowrap'}}>{new Date(t.ts).toLocaleTimeString()}</td>
                  <td style={{padding:'7px 12px',fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#4a6a8a'}}>{t.src_ip}</td>
                  <td style={{padding:'7px 12px',fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#4a6a8a'}}>{t.dst_ip}:{t.dst_port}<span style={{fontSize:9,color:'#1a3050',marginLeft:4}}>({t.dst_port_name})</span></td>
                  <td style={{padding:'7px 12px'}}><IBadge color="#06b6d4">{t.proto}</IBadge></td>
                  <td style={{padding:'7px 12px',fontSize:11,fontWeight:700,color:ac(t.atk)}}>{t.atk.toUpperCase()}</td>
                  <td style={{padding:'7px 12px',fontSize:10,color:'#3a5a78'}}>{t.stride}</td>
                  <td style={{padding:'7px 12px'}}><SevBadge sev={t.severity}/></td>
                  <td style={{padding:'7px 12px',fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#4a6a8a'}}>{t.src_bytes.toLocaleString()}</td>
                  <td style={{padding:'7px 12px'}}>
                    <div style={{display:'flex',alignItems:'center',gap:5}}>
                      <div style={{width:32,height:3,background:'rgba(0,180,255,.08)',borderRadius:2,overflow:'hidden'}}>
                        <div style={{height:'100%',width:t.confidence+'%',background:t.confidence>85?'#22c55e':'#fbbf24'}}/>
                      </div>
                      <span style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:'#4a6a8a'}}>{t.confidence}%</span>
                    </div>
                  </td>
                  <td style={{padding:'7px 12px'}}><IBadge color="#a855f7">{t.model}</IBadge></td>
                  <td style={{padding:'7px 12px'}}><IBadge color="#f59e0b">{t.layer}</IBadge></td>
                  <td style={{padding:'7px 12px',fontSize:11,fontWeight:700,color:t.blocked?'#22c55e':'#ef4444'}}>{t.blocked?'✓ Blocked':'● Active'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Critical toast */}
      {toast && (
        <div style={{position:'fixed',top:70,right:24,zIndex:1000,background:'rgba(4,10,22,.98)',border:`1px solid rgba(239,68,68,.5)`,borderRadius:12,padding:'16px 20px',minWidth:320,boxShadow:'0 0 30px rgba(239,68,68,.2)',animation:'slideIn .3s ease'}}>
          <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:8}}>
            <span style={{fontSize:18}}>🚨</span>
            <span style={{fontSize:13,fontWeight:800,color:'#ef4444'}}>CRITICAL THREAT DETECTED</span>
            <SevBadge sev="critical"/>
          </div>
          <div style={{fontSize:13,fontWeight:700,color:ac(toast.atk),marginBottom:4}}>{toast.atk.toUpperCase()}</div>
          <div style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#3a5a78'}}>{toast.src_ip} → {toast.dst_ip}:{toast.dst_port}</div>
          <div style={{fontSize:11,color:'#2d4a68',marginTop:4}}>{toast.stride} · {toast.src_bytes.toLocaleString()} bytes</div>
        </div>
      )}

      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}} @keyframes slideIn{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}`}</style>
    </div>
  )
}
