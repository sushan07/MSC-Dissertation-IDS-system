// components/UI.jsx — complete component library
import { SEV_COLOR, SEV_BG, SEV_BORDER } from '../utils/engine'

// ─── Stat Card ──────────────────────────────────────────────────
export function StatCard({ icon, value, label, sub, color='#06b6d4', delay=0, trend }) {
  return (
    <div style={{
      background:'linear-gradient(135deg,rgba(8,18,36,.98),rgba(4,10,22,.98))',
      border:'1px solid rgba(0,180,255,.1)', borderTop:`2px solid ${color}`,
      borderRadius:10, padding:'18px 20px', position:'relative', overflow:'hidden',
      animation:`fadeUp .4s ${delay}s both`,
    }}>
      <div style={{position:'absolute',top:12,right:14,fontSize:22,opacity:.2}}>{icon}</div>
      <div style={{fontSize:28,fontWeight:800,color,fontFamily:"'JetBrains Mono',monospace",lineHeight:1,marginBottom:5,letterSpacing:-1,animation:`countUp .6s ${delay+.1}s both`}}>{value}</div>
      <div style={{fontSize:12,color:'#5a80a0',fontWeight:500,marginBottom:2}}>{label}</div>
      {sub  && <div style={{fontSize:10,color:'#2a4060',fontFamily:"'JetBrains Mono',monospace",marginTop:2}}>{sub}</div>}
      {trend!==undefined && <div style={{fontSize:10,color:trend>0?'#22c55e':'#ef4444',marginTop:4,fontWeight:600}}>{trend>0?'▲':'▼'} {Math.abs(trend)}% vs last period</div>}
      <div style={{position:'absolute',inset:0,background:`radial-gradient(ellipse at 90% 50%,${color}07,transparent 70%)`,pointerEvents:'none'}}/>
    </div>
  )
}

// ─── Panel ──────────────────────────────────────────────────────
export function Panel({ title, sub, children, accent, action, style={}, noPad }) {
  return (
    <div style={{background:'rgba(6,12,24,.98)',border:'1px solid rgba(0,180,255,.08)',borderRadius:10,...(accent?{borderLeft:`3px solid ${accent}`}:{}),...style}}>
      {(title||action) && (
        <div style={{padding:'14px 18px',borderBottom:'1px solid rgba(0,180,255,.06)',display:'flex',alignItems:'center',gap:10}}>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:600,color:'#d0e8f8'}}>{title}</div>
            {sub&&<div style={{fontSize:11,color:'#2d4a68',fontStyle:'italic',marginTop:1}}>{sub}</div>}
          </div>
          {action}
        </div>
      )}
      <div style={noPad?{}:{padding:'16px 18px'}}>{children}</div>
    </div>
  )
}

// ─── Metric Bar ─────────────────────────────────────────────────
export function MBar({ label, value, color='#06b6d4', max=100 }) {
  return (
    <div style={{marginBottom:11}}>
      <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
        <span style={{fontSize:12,color:'#5a80a0'}}>{label}</span>
        <span style={{fontSize:12,fontFamily:"'JetBrains Mono',monospace",color:'#d0e8f8',fontWeight:600}}>{value}%</span>
      </div>
      <div style={{height:5,background:'rgba(0,180,255,.07)',borderRadius:3,overflow:'hidden'}}>
        <div style={{height:'100%',width:`${Math.min(100,value/max*100).toFixed(1)}%`,background:color,borderRadius:3,transition:'width 1.3s cubic-bezier(.4,0,.2,1)'}}/>
      </div>
    </div>
  )
}

// ─── Severity Badge ──────────────────────────────────────────────
export function SevBadge({ sev }) {
  const c=SEV_COLOR[sev]||'#22c55e'
  return <span style={{background:SEV_BG[sev]||SEV_BG.low,color:c,border:`1px solid ${SEV_BORDER[sev]||SEV_BORDER.low}`,borderRadius:5,padding:'2px 8px',fontSize:10,fontWeight:700,fontFamily:"'JetBrains Mono',monospace",textTransform:'uppercase',letterSpacing:'.05em'}}>{sev}</span>
}

// ─── Info Badge ──────────────────────────────────────────────────
export function IBadge({ children, color='#06b6d4' }) {
  return <span style={{background:`${color}14`,color,border:`1px solid ${color}30`,borderRadius:5,padding:'2px 8px',fontSize:10,fontWeight:600,fontFamily:"'JetBrains Mono',monospace",letterSpacing:'.04em'}}>{children}</span>
}

// ─── Table ───────────────────────────────────────────────────────
export function Table({ title, sub, count, children, maxH=420, action, style={} }) {
  return (
    <div style={{background:'rgba(6,12,24,.98)',border:'1px solid rgba(0,180,255,.08)',borderRadius:10,overflow:'hidden',...style}}>
      {(title||count!==undefined||action) && (
        <div style={{padding:'12px 18px',borderBottom:'1px solid rgba(0,180,255,.06)',display:'flex',alignItems:'center',gap:10}}>
          <div style={{flex:1}}>
            <span style={{fontSize:13,fontWeight:600,color:'#d0e8f8'}}>{title}</span>
            {sub&&<span style={{fontSize:11,color:'#2d4a68',fontStyle:'italic',marginLeft:8}}>{sub}</span>}
          </div>
          {count!==undefined&&<span style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:'#2d4a68'}}>{typeof count==='number'?count.toLocaleString():count}</span>}
          {action}
        </div>
      )}
      <div style={{overflowX:'auto',overflowY:'auto',maxHeight:maxH}}>
        <table style={{width:'100%',borderCollapse:'collapse'}}>{children}</table>
      </div>
    </div>
  )
}

export function TH({ children, w }) {
  return <th style={{background:'rgba(0,10,24,.9)',padding:'9px 14px',textAlign:'left',fontSize:10,fontWeight:700,color:'#2d4a68',letterSpacing:'.1em',textTransform:'uppercase',borderBottom:'1px solid rgba(0,180,255,.06)',whiteSpace:'nowrap',position:'sticky',top:0,zIndex:3,...(w?{width:w}:{})}}>{children}</th>
}

export function TD({ children, mono, bold, color, align='left', style={} }) {
  return <td style={{padding:'8px 14px',fontSize:mono?11:12,fontFamily:mono?"'JetBrains Mono',monospace":'inherit',color:color||(bold?'#d0e8f8':'#4a6a8a'),fontWeight:bold?600:400,borderBottom:'1px solid rgba(0,180,255,.04)',whiteSpace:'nowrap',textAlign:align,...style}}>{children}</td>
}

// ─── Page Header ─────────────────────────────────────────────────
export function PageHdr({ icon, title, sub, action }) {
  return (
    <div style={{marginBottom:22,display:'flex',alignItems:'flex-start',justifyContent:'space-between',flexWrap:'wrap',gap:10}}>
      <div>
        <h2 style={{fontSize:20,fontWeight:800,color:'#e2edf8',display:'flex',alignItems:'center',gap:10,marginBottom:4,letterSpacing:-.4}}>
          <span style={{fontSize:22}}>{icon}</span>{title}
        </h2>
        {sub&&<p style={{fontSize:12,color:'#2d4a68',fontStyle:'italic',paddingLeft:32}}>{sub}</p>}
      </div>
      {action}
    </div>
  )
}

// ─── Grid ────────────────────────────────────────────────────────
export const G = ({ cols='1fr 1fr', gap=14, mb=14, children, style={} }) => (
  <div style={{display:'grid',gridTemplateColumns:cols,gap,marginBottom:mb,...style}}>{children}</div>
)

// ─── Spinner ─────────────────────────────────────────────────────
export function Spinner({ size=28, color='#06b6d4' }) {
  return <div style={{width:size,height:size,border:`2px solid rgba(0,180,255,.12)`,borderTop:`2px solid ${color}`,borderRadius:'50%',animation:'spin .8s linear infinite',flexShrink:0}}/>
}

// ─── Empty state ─────────────────────────────────────────────────
export function Empty({ icon='📭', text='No data available' }) {
  return <div style={{padding:'48px 24px',textAlign:'center',color:'#2d4a68'}}>
    <div style={{fontSize:36,marginBottom:10}}>{icon}</div>
    <div style={{fontSize:13}}>{text}</div>
  </div>
}

// ─── Tooltip charts config ────────────────────────────────────────
export const TT_STYLE = {
  background:'#04080f', border:'1px solid rgba(0,180,255,.18)',
  borderRadius:8, fontSize:11.5, color:'#d0e8f8', padding:'8px 12px'
}
export const AX_STYLE = {
  tick:{ fill:'#2d4a68', fontSize:10, fontFamily:"'JetBrains Mono',monospace" },
  tickLine: false, axisLine: false
}
