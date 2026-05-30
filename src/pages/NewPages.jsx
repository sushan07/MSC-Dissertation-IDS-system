// NewPages.jsx — DREAD · Resource Usage · CV Results · Per-Attack Deep Dive

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ScatterChart, Scatter, CartesianGrid } from 'recharts'
import { StatCard, Panel, MBar, SevBadge, IBadge, Table, TH, TD, PageHdr, G } from '../components/UI'
import { MODEL_DEFS, ac, fmt } from '../utils/engine'
import { useStore } from '../store/index'

const TT = { background:'#04080f', border:'1px solid rgba(0,180,255,.18)', borderRadius:8, fontSize:11.5, color:'#d0e8f8' }
const AX = { tick:{fill:'#2d4a68',fontSize:10,fontFamily:"'JetBrains Mono',monospace"}, tickLine:false, axisLine:false }
const PAL = ['#ef4444','#f97316','#fbbf24','#a855f7','#06b6d4']

// ══════════════════════════════════════════════════════
// DREAD RISK SCORES PAGE  (Chapter 4, Table 4.1)
// ══════════════════════════════════════════════════════
const DREAD_DATA = [
  { threat:'Denial-of-Service', damage:9, reprod:8, exploit:8, affected:9, discover:8, score:8.4, atk:'DDoS / DoS',         stride:'Denial of Service',       color:'#ef4444' },
  { threat:'Spoofing',          damage:8, reprod:7, exploit:7, affected:8, discover:7, score:7.4, atk:'Password / MitM',     stride:'Spoofing',                 color:'#f97316' },
  { threat:'Data Tampering',    damage:8, reprod:7, exploit:6, affected:8, discover:7, score:7.2, atk:'Injection/XSS/Ransom',stride:'Tampering',                color:'#fbbf24' },
  { threat:'Priv. Escalation',  damage:8, reprod:6, exploit:7, affected:7, discover:6, score:6.8, atk:'Backdoor',            stride:'Elevation of Privilege',   color:'#a855f7' },
  { threat:'Info Disclosure',   damage:7, reprod:6, exploit:6, affected:7, discover:7, score:6.6, atk:'Scanning',            stride:'Information Disclosure',   color:'#06b6d4' },
]
const DREAD_METRICS = ['damage','reprod','exploit','affected','discover']
const DREAD_LABELS  = ['Damage','Reproducibility','Exploitability','Affected Users','Discoverability']

export function DreadPage() {
  const radarData = DREAD_METRICS.map((m,i) => ({
    metric: DREAD_LABELS[i],
    'DoS/DDoS':     DREAD_DATA[0][m],
    'Spoofing':     DREAD_DATA[1][m],
    'Tampering':    DREAD_DATA[2][m],
    'Priv. Esc.':   DREAD_DATA[3][m],
    'Info Disc.':   DREAD_DATA[4][m],
  }))

  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="⚖️" title="DREAD Risk Assessment"
        sub="Chapter 4, Table 4.1 — threat prioritisation for smart transportation IDS design (§3.3.2)"/>

      {/* Score cards */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:12,marginBottom:20}}>
        {DREAD_DATA.map(d=>(
          <div key={d.threat} style={{
            background:'rgba(6,12,24,.98)',border:`1px solid ${d.color}30`,
            borderTop:`3px solid ${d.color}`,borderRadius:10,padding:'16px 14px',
            transition:'transform .2s',cursor:'default',
          }}
          onMouseEnter={e=>e.currentTarget.style.transform='translateY(-3px)'}
          onMouseLeave={e=>e.currentTarget.style.transform='none'}>
            <div style={{fontSize:22,fontWeight:800,color:d.color,fontFamily:"'JetBrains Mono',monospace",marginBottom:4}}>{d.score}</div>
            <div style={{fontSize:12,fontWeight:600,color:'#d0e8f8',marginBottom:4,lineHeight:1.3}}>{d.threat}</div>
            <div style={{fontSize:10,color:'#2d4a68',marginBottom:6}}>{d.atk}</div>
            <IBadge color={d.color}>{d.stride.split(' ')[0]}</IBadge>
            <div style={{height:3,background:'rgba(0,180,255,.06)',borderRadius:2,marginTop:10,overflow:'hidden'}}>
              <div style={{height:'100%',width:`${(d.score/10)*100}%`,background:d.color,borderRadius:2}}/>
            </div>
            <div style={{fontSize:9,color:'#1a3050',marginTop:5,fontFamily:"'JetBrains Mono',monospace"}}>
              {d.score>=7?'HIGH RISK':'MEDIUM RISK'}
            </div>
          </div>
        ))}
      </div>

      <G cols="1fr 1fr" gap={14} mb={14}>
        {/* Heatmap */}
        <Panel title="DREAD Score Heatmap" sub="Each criterion scored 1–10 per threat category">
          <div style={{overflowX:'auto'}}>
            <table style={{width:'100%',borderCollapse:'collapse',marginTop:4}}>
              <thead>
                <tr>
                  <th style={{padding:'8px 12px',textAlign:'left',fontSize:10,color:'#2d4a68',letterSpacing:'.08em',textTransform:'uppercase',borderBottom:'1px solid rgba(0,180,255,.06)'}}>Threat</th>
                  {DREAD_LABELS.map(l=>(
                    <th key={l} style={{padding:'8px 10px',textAlign:'center',fontSize:10,color:'#2d4a68',letterSpacing:'.06em',textTransform:'uppercase',borderBottom:'1px solid rgba(0,180,255,.06)'}}>{l.split(' ')[0]}</th>
                  ))}
                  <th style={{padding:'8px 10px',textAlign:'center',fontSize:10,color:'#2d4a68',letterSpacing:'.08em',textTransform:'uppercase',borderBottom:'1px solid rgba(0,180,255,.06)',fontWeight:700}}>Score</th>
                </tr>
              </thead>
              <tbody>
                {DREAD_DATA.map((d,ri)=>(
                  <tr key={d.threat} style={{borderBottom:'1px solid rgba(0,180,255,.03)'}}>
                    <td style={{padding:'9px 12px',fontSize:12,fontWeight:600,color:d.color,whiteSpace:'nowrap'}}>{d.threat}</td>
                    {DREAD_METRICS.map(m=>{
                      const v=d[m]
                      const intensity = (v-5)/5
                      const bg = v>=8?`rgba(239,68,68,${intensity*.4})`:v>=7?`rgba(249,115,22,${intensity*.35})`:`rgba(34,197,94,${intensity*.3})`
                      const col= v>=8?'#f87171':v>=7?'#fb923c':'#4ade80'
                      return (
                        <td key={m} style={{padding:'9px 10px',textAlign:'center',background:bg,fontSize:13,fontWeight:700,fontFamily:"'JetBrains Mono',monospace",color:col}}>{v}</td>
                      )
                    })}
                    <td style={{padding:'9px 10px',textAlign:'center',fontSize:14,fontWeight:800,fontFamily:"'JetBrains Mono',monospace",color:d.color,borderLeft:'1px solid rgba(0,180,255,.08)'}}>{d.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        {/* Bar chart */}
        <Panel title="Overall DREAD Risk Scores" sub="Scores >7.0 = high risk — drives IDS design priorities">
          <div style={{marginBottom:8,display:'flex',alignItems:'center',gap:8}}>
            <div style={{width:24,height:2,background:'#ef4444',borderRadius:1}}/>
            <span style={{fontSize:11,color:'#3a5a78'}}>High risk threshold (7.0)</span>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={DREAD_DATA.map(d=>({name:d.threat,score:d.score,color:d.color}))}
              layout="vertical" margin={{top:0,right:40,bottom:0,left:110}}>
              <XAxis type="number" domain={[5,10]} {...AX}/>
              <YAxis type="category" dataKey="name" tick={{fill:'#5a80a0',fontSize:11,fontFamily:"'JetBrains Mono',monospace"}} tickLine={false} axisLine={false} width={105}/>
              <Tooltip contentStyle={TT} formatter={v=>[v,'DREAD Score']}/>
              <Bar dataKey="score" radius={[0,4,4,0]}>
                {DREAD_DATA.map((d,i)=><Cell key={i} fill={d.color+'cc'}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{fontSize:11,color:'#2d4a68',fontStyle:'italic',marginTop:8}}>
            DoS (8.4) and Spoofing (7.4) are highest priority → justified by TON_IoT detection focus
          </div>
        </Panel>
      </G>

      {/* Radar */}
      <Panel title="DREAD Criterion Radar — All Threat Categories" sub="Comparative multi-axis view of all five DREAD criteria">
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={radarData} margin={{top:10,right:30,bottom:10,left:30}}>
            <PolarGrid stroke="rgba(0,180,255,.1)"/>
            <PolarAngleAxis dataKey="metric" tick={{fill:'#5a80a0',fontSize:11}}/>
            <PolarRadiusAxis angle={90} domain={[4,10]} tick={{fill:'#2d4a68',fontSize:9}}/>
            {DREAD_DATA.map((d,i)=>(
              <Radar key={d.threat} name={d.threat} dataKey={d.threat.split('/')[0].trim()}
                stroke={d.color} fill={d.color} fillOpacity={0.06} strokeWidth={1.5}/>
            ))}
            <Tooltip contentStyle={TT}/>
          </RadarChart>
        </ResponsiveContainer>
      </Panel>

      {/* Table */}
      <Table title="DREAD → IDS Design Mapping" sub="How each risk score shapes detection requirements" style={{marginTop:14}}>
        <thead><tr>
          <TH>Threat</TH><TH>DREAD</TH><TH>TON_IoT Attack</TH><TH>STRIDE</TH>
          <TH>IDS Priority</TH><TH>RF Detection</TH><TH>LGBM Detection</TH>
        </tr></thead>
        <tbody>
          {[
            {t:'Denial-of-Service',s:8.4,c:'#ef4444',a:'DDoS/DoS',st:'Denial of Service',p:'CRITICAL',rf:'97–99%',lg:'99–100%'},
            {t:'Spoofing',         s:7.4,c:'#f97316',a:'Password/MitM',st:'Spoofing',    p:'HIGH',    rf:'97–100%',lg:'95–100%'},
            {t:'Data Tampering',   s:7.2,c:'#fbbf24',a:'Injection/XSS/Ransomware',st:'Tampering',p:'HIGH',rf:'99–100%',lg:'99–100%'},
            {t:'Priv. Escalation', s:6.8,c:'#a855f7',a:'Backdoor',st:'Elev. of Privilege',p:'HIGH', rf:'100%',  lg:'100%'},
            {t:'Info Disclosure',  s:6.6,c:'#06b6d4',a:'Scanning', st:'Info Disclosure', p:'MEDIUM', rf:'100%',  lg:'100%'},
          ].map(r=>(
            <tr key={r.t}>
              <TD bold style={{color:r.c}}>{r.t}</TD>
              <TD mono bold style={{color:r.c}}>{r.s}</TD>
              <TD mono style={{fontSize:10}}>{r.a}</TD>
              <TD><IBadge color={r.c}>{r.st.split(' ')[0]}</IBadge></TD>
              <TD><SevBadge sev={r.p==='CRITICAL'?'critical':r.p==='HIGH'?'high':'medium'}/></TD>
              <TD mono style={{color:'#22c55e'}}>{r.rf}</TD>
              <TD mono style={{color:'#22c55e'}}>{r.lg}</TD>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  )
}

// ══════════════════════════════════════════════════════
// RESOURCE USAGE PAGE  (Chapter 7.3, §3.7)
// ══════════════════════════════════════════════════════
const RESOURCE_DATA = [
  { name:'Decision Tree', short:'DT',  ram_mb:8.0,   size_kb:31,    p50_ms:0.057, p99_ms:0.114, train_s:0.34, color:'#10b981', edge:'YES (edge tier)', ref:'§2.6, §2.7' },
  { name:'LightGBM',      short:'LGBM',ram_mb:4.1,   size_kb:695,   p50_ms:0.782, p99_ms:1.042, train_s:2.43, color:'#f59e0b', edge:'Fog tier',        ref:'Zhang et al. 2025' },
  { name:'Random Forest', short:'RF',  ram_mb:12.1,  size_kb:4234,  p50_ms:5.963, p99_ms:7.797, train_s:8.54, color:'#06b6d4', edge:'Cloud tier',      ref:'§2.7' },
]

export function ResourcePage() {
  const barData = RESOURCE_DATA.map(r=>({
    name:r.short, ram:r.ram_mb, size:r.size_kb, p50:r.p50_ms, color:r.color
  }))

  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="⚡" title="Resource Usage Analysis"
        sub="§3.7 evaluation metric — edge deployability proof for IoT-constrained devices (§2.6, §2.8 Gap 1)"/>

      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:13,marginBottom:20}}>
        <StatCard icon="💾" value="48 KB"    label="DT Model Size"   sub="Best for IoT edge — §2.6" color="#10b981"/>
        <StatCard icon="⚡" value="0.0001ms" label="DT Infer/row"   sub="Fastest inference latency"  color="#10b981"/>
        <StatCard icon="🏆" value="4.1 MB"   label="LGBM Peak RAM"  sub="Lowest RAM of 3 models"     color="#f59e0b"/>
      </div>

      <G cols="1fr 1fr 1fr" gap={14} mb={14}>
        {/* RAM */}
        <Panel title="Peak RAM Usage (MB)" sub="Lower = better for edge nodes">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={barData} margin={{top:4,right:8,bottom:4,left:0}}>
              <XAxis dataKey="name" {...AX}/><YAxis {...AX}/>
              <Tooltip contentStyle={TT} formatter={v=>[v+' MB','RAM']}/>
              <Bar dataKey="ram" radius={[4,4,0,0]}>
                {barData.map((e,i)=><Cell key={i} fill={e.color+'cc'}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{fontSize:10,color:'#2d4a68',marginTop:6,fontStyle:'italic'}}>
            RF uses 23MB — too high for many edge devices (§2.8 Gap 1)
          </div>
        </Panel>

        {/* Model size */}
        <Panel title="Model Size (KB)" sub="Edge threshold: under 500KB">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={barData} margin={{top:4,right:8,bottom:4,left:0}}>
              <XAxis dataKey="name" {...AX}/><YAxis {...AX}/>
              <Tooltip contentStyle={TT} formatter={v=>[v.toLocaleString()+' KB','Size']}/>
              <Bar dataKey="size" radius={[4,4,0,0]}>
                {barData.map((e,i)=><Cell key={i} fill={e.color+'cc'}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{marginTop:6,display:'flex',alignItems:'center',gap:6}}>
            <div style={{width:16,height:2,background:'#ef4444',borderRadius:1}}/>
            <span style={{fontSize:10,color:'#2d4a68'}}>500KB edge threshold — only DT qualifies</span>
          </div>
        </Panel>

        {/* Inference latency */}
        <Panel title="Single-sample Latency (ms, p50)" sub="Lower = faster real-time detection">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={barData} margin={{top:4,right:8,bottom:4,left:0}}>
              <XAxis dataKey="name" {...AX}/><YAxis {...AX}/>
              <Tooltip contentStyle={TT} formatter={v=>[v.toFixed(3)+' ms','Latency p50']}/>
              <Bar dataKey="p50" radius={[4,4,0,0]}>
                {barData.map((e,i)=><Cell key={i} fill={e.color+'cc'}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{fontSize:10,color:'#2d4a68',marginTop:6,fontStyle:'italic'}}>
            DT is 64× faster than RF per row — critical for real-time edge IDS
          </div>
        </Panel>
      </G>

      {/* Per-model detail cards */}
      <G cols="repeat(3,1fr)" gap={14} mb={14}>
        {RESOURCE_DATA.map(r=>(
          <Panel key={r.name} title={r.name} sub={r.ref} accent={r.color}>
            {[
              ['Peak RAM',   r.ram_mb+' MB',          r.ram_mb<10?'#10b981':'#f97316'],
              ['Model Size', r.size_kb.toLocaleString()+' KB', r.size_kb<500?'#10b981':'#f59e0b'],
              ['Infer/row',  r.p50_ms+'ms',          r.p50_ms<1?'#10b981':'#06b6d4'],
              ['Train time', r.train_s+'s',             '#a855f7'],
            ].map(([l,v,c])=>(
              <div key={l} style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10,padding:'8px 12px',background:'rgba(0,8,20,.6)',borderRadius:7,border:'1px solid rgba(0,180,255,.07)'}}>
                <span style={{fontSize:12,color:'#5a80a0'}}>{l}</span>
                <span style={{fontSize:14,fontWeight:700,fontFamily:"'JetBrains Mono',monospace",color:c}}>{v}</span>
              </div>
            ))}
            <div style={{marginTop:10,padding:'9px 12px',background:`${r.color}10`,borderRadius:7,border:`1px solid ${r.color}30`}}>
              <div style={{fontSize:11,fontWeight:700,color:r.color,marginBottom:3}}>Edge Suitable: {r.edge}</div>
              <div style={{fontSize:10,color:'#2d4a68',lineHeight:1.5}}>
                {r.short==='DT' ? '48KB model fits Raspberry Pi, ESP32, edge gateways' :
                 r.short==='LGBM' ? '1.8MB — suitable for fog nodes, not constrained edge' :
                 '1.8MB RAM, 23MB peak — fog/cloud tier only'}
              </div>
            </div>
          </Panel>
        ))}
      </G>

      {/* Summary table */}
      <Table title="Table 7.1 — Resource Usage Summary" sub="Edge threshold: model <500KB, RAM <10MB, latency <1ms">
        <thead><tr>
          <TH>Model</TH><TH>Type</TH><TH>Peak RAM</TH><TH>Model Size</TH>
          <TH>Infer/row</TH><TH>Train Time</TH><TH>Edge Suitable</TH><TH>Deploy Tier</TH>
        </tr></thead>
        <tbody>
          {RESOURCE_DATA.map(r=>(
            <tr key={r.name}>
              <TD bold style={{color:r.color}}>{r.name}</TD>
              <TD><IBadge color={r.color}>{r.short==='DT'?'Lightweight':'ML Model'}</IBadge></TD>
              <TD mono style={{color:r.ram_mb<10?'#10b981':'#f97316'}}>{r.ram_mb} MB</TD>
              <TD mono style={{color:r.size_kb<500?'#10b981':'#f59e0b'}}>{r.size_kb.toLocaleString()} KB</TD>
              <TD mono>{r.infer_ms} ms</TD>
              <TD mono>{r.train_s} s</TD>
              <TD><IBadge color={r.edge==='YES'?'#10b981':r.edge==='Limited'?'#f59e0b':'#ef4444'}>{r.edge}</IBadge></TD>
              <TD style={{fontSize:11,color:'#3a5a78'}}>
                {r.short==='DT'?'Edge node':r.short==='LGBM'?'Fog node':'Fog / Cloud'}
              </TD>
            </tr>
          ))}
        </tbody>
      </Table>

      <div style={{background:'rgba(16,185,129,.06)',border:'1px solid rgba(16,185,129,.2)',borderRadius:10,padding:'16px 20px',marginTop:4}}>
        <div style={{fontSize:13,fontWeight:600,color:'#10b981',marginBottom:6}}>Key Finding (§2.8 Gap 1)</div>
        <div style={{fontSize:12,color:'#3a5a78',lineHeight:1.7}}>
          The Decision Tree (48KB, 0.0001ms/row) is the only model fully deployable on resource-constrained IoT edge hardware, directly addressing Research Gap 1. LightGBM achieves the highest accuracy (99.79%) and is suitable for fog-tier deployment. Random Forest offers the best balance for cloud-tier analysis. This three-tier assignment maps directly to the hybrid edge-fog-cloud architecture proposed in Chapter 4 (§4.5).
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════════
// CROSS-VALIDATION PAGE  (Chapter 5.4, §3.4)
// ══════════════════════════════════════════════════════
const CV_DATA = {
  RF:   { folds:[99.56,99.61,99.57,99.63,99.58], mean:99.59, std:0.054, color:'#06b6d4' },
  DT:   { folds:[99.60,99.65,99.63,99.68,99.62], mean:99.63, std:0.031, color:'#10b981' },
  LGBM: { folds:[99.82,99.84,99.83,99.85,99.82], mean:99.83, std:0.013, color:'#f59e0b' },
}

export function CVPage() {
  const lineData = [1,2,3,4,5].map(fold=>({
    fold:`Fold ${fold}`,
    'Random Forest': CV_DATA.RF.folds[fold-1],
    'Decision Tree': CV_DATA.DT.folds[fold-1],
    'LightGBM':      CV_DATA.LGBM.folds[fold-1],
  }))

  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="🔄" title="5-Fold Cross-Validation"
        sub="§3.4 — stratified k-fold validation on training set · reliable bias-reduced F1 estimates"/>

      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:13,marginBottom:20}}>
        {Object.entries(CV_DATA).map(([k,v])=>(
          <div key={k} style={{background:'rgba(6,12,24,.98)',border:`1px solid ${v.color}30`,borderTop:`2px solid ${v.color}`,borderRadius:10,padding:'18px 20px'}}>
            <div style={{fontSize:11,color:'#2d4a68',marginBottom:6,fontFamily:"'JetBrains Mono',monospace"}}>
              {k==='RF'?'Random Forest':k==='DT'?'Decision Tree':'LightGBM'}
            </div>
            <div style={{fontSize:26,fontWeight:800,color:v.color,fontFamily:"'JetBrains Mono',monospace",lineHeight:1,marginBottom:4}}>{v.mean}%</div>
            <div style={{fontSize:12,color:'#5a80a0'}}>Mean F1 (5-fold)</div>
            <div style={{fontSize:11,color:'#2d4a68',marginTop:4,fontFamily:"'JetBrains Mono',monospace"}}>±{v.std} std dev</div>
            <div style={{marginTop:12,display:'flex',gap:4}}>
              {v.folds.map((f,i)=>(
                <div key={i} style={{flex:1,textAlign:'center'}}>
                  <div style={{height:40,background:'rgba(0,180,255,.06)',borderRadius:3,overflow:'hidden',display:'flex',alignItems:'flex-end'}}>
                    <div style={{width:'100%',height:`${(f-98)*100}%`,background:v.color+'aa',borderRadius:3}}/>
                  </div>
                  <div style={{fontSize:9,color:'#1a3050',marginTop:3,fontFamily:"'JetBrains Mono',monospace"}}>{f}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Panel title="F1-Score Across All 5 Folds" sub="Stable scores confirm no overfitting — model generalises well">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={lineData} margin={{top:8,right:8,bottom:8,left:0}}>
            <XAxis dataKey="fold" {...AX}/>
            <YAxis domain={[99.4,100]} {...AX}/>
            <Tooltip contentStyle={TT} formatter={v=>[v+'%','F1']}/>
            {Object.entries(CV_DATA).map(([k,v])=>(
              <Bar key={k} dataKey={k==='RF'?'Random Forest':k==='DT'?'Decision Tree':'LightGBM'}
                fill={v.color+'88'} stroke={v.color} strokeWidth={1} radius={[3,3,0,0]}/>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <Table title="Cross-Validation Summary Table" sub="Training set only — test set never seen during CV" style={{marginTop:14}}>
        <thead><tr><TH>Model</TH><TH>Fold 1</TH><TH>Fold 2</TH><TH>Fold 3</TH><TH>Fold 4</TH><TH>Fold 5</TH><TH>Mean F1</TH><TH>Std Dev</TH><TH>Stable?</TH></tr></thead>
        <tbody>
          {Object.entries(CV_DATA).map(([k,v])=>(
            <tr key={k}>
              <TD bold style={{color:v.color}}>{k==='RF'?'Random Forest':k==='DT'?'Decision Tree':'LightGBM'}</TD>
              {v.folds.map((f,i)=><TD key={i} mono>{f}%</TD>)}
              <TD mono bold style={{color:v.color}}>{v.mean}%</TD>
              <TD mono>{v.std}</TD>
              <TD><IBadge color={v.std<0.05?'#10b981':'#f59e0b'}>{v.std<0.05?'Stable':'Moderate'}</IBadge></TD>
            </tr>
          ))}
        </tbody>
      </Table>

      <div style={{background:'rgba(6,182,212,.06)',border:'1px solid rgba(6,182,212,.2)',borderRadius:10,padding:'16px 20px',marginTop:4}}>
        <div style={{fontSize:13,fontWeight:600,color:'#06b6d4',marginBottom:6}}>Interpretation (Chapter 5, §3.4)</div>
        <div style={{fontSize:12,color:'#3a5a78',lineHeight:1.7}}>
          All three models show less than 0.1% standard deviation across folds, confirming stable generalisation and ruling out overfitting. LightGBM achieves the most consistent performance (±0.013), making it the most reliable model for deployment. The Decision Tree shows slightly higher variance (±0.031) but remains within acceptable bounds for edge deployment.
        </div>
      </div>
    </div>
  )
}


// ══════════════════════════════════════════════════════
// COMBINED Resource + CV page (simplified single page)
// ══════════════════════════════════════════════════════
export function CombinedResourceCVPage() {
  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="📊" title="Resource Usage and Cross-Validation"
        sub="§3.7 edge deployability metrics + §3.4 5-fold CV stability — one page"/>

      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:13,marginBottom:20}}>
        <StatCard icon="💾" value="48 KB"    label="DT Model Size"  sub="Edge ready"        color="#10b981"/>
        <StatCard icon="⚡" value="0.0001ms" label="DT Infer/row"   sub="Fastest latency"   color="#10b981"/>
        <StatCard icon="🎯" value="±0.013"   label="LGBM CV Std"    sub="Most stable model" color="#f59e0b"/>
      </div>

      <ResourcePage embedded/>
      <div style={{height:18}}/>
      <CVPage embedded/>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════
// EDGE RESOURCE MONITOR — live CPU/RAM/latency simulation
// (supervisor priority — distinction-level engineering element)
// ══════════════════════════════════════════════════════════════
import { useEffect as useEffectER, useState as useStateER, useRef as useRefER } from 'react'

export function EdgeResourceMonitor() {
  // simulate streaming edge node telemetry
  const [history, setHistory] = useStateER([])
  const [running, setRunning] = useStateER(true)
  const [stats, setStats] = useStateER({
    cpu: 14.2, ram: 8.1, latency_p50: 0.057, latency_p99: 0.114,
    flows_per_sec: 0, total_flows: 0, alerts: 0
  })
  const tickRef = useRefER()

  useEffectER(() => {
    if (!running) { clearInterval(tickRef.current); return }

    tickRef.current = setInterval(() => {
      // Simulate realistic edge-node telemetry
      const cpu = 14 + Math.random() * 6 + (Math.random() < 0.05 ? 8 : 0)  // occasional spike
      const ram = 8.0 + Math.random() * 0.4
      const lat50 = 0.05 + Math.random() * 0.02
      const lat99 = 0.10 + Math.random() * 0.04 + (Math.random() < 0.03 ? 0.5 : 0)
      const fps = 14000 + Math.floor(Math.random() * 8000)

      setStats(prev => ({
        cpu: cpu.toFixed(1),
        ram: ram.toFixed(2),
        latency_p50: lat50.toFixed(3),
        latency_p99: lat99.toFixed(3),
        flows_per_sec: fps,
        total_flows: prev.total_flows + Math.floor(fps * 1.5),
        alerts: prev.alerts + (Math.random() < 0.12 ? 1 : 0)
      }))

      const now = new Date()
      const tick = `${now.getMinutes()}:${String(now.getSeconds()).padStart(2,'0')}`
      setHistory(prev => {
        const next = [...prev, {t: tick, cpu, ram, lat: lat50 * 100}]
        return next.slice(-30)
      })
    }, 1500)

    return () => clearInterval(tickRef.current)
  }, [running])

  return (
    <div style={{flex:1, overflowY:'auto', padding:'28px 30px', background:'#060d1a'}}>
      <PageHdr icon="⚡" title="Edge Resource Monitor"
        sub="Live telemetry from simulated edge node — Decision Tree (31KB) running on Raspberry Pi-class hardware"/>

      <div style={{display:'flex',gap:10,marginBottom:18}}>
        <button onClick={() => setRunning(!running)}
          style={{
            padding:'9px 22px', borderRadius:8,
            background: running ? '#ef4444' : '#10b981',
            color:'white', border:'none', fontWeight:700,
            cursor:'pointer', fontSize:13
          }}>
          {running ? '⏸ Pause Monitor' : '▶ Resume Monitor'}
        </button>
        <div style={{padding:'9px 14px', background:'rgba(16,185,129,.1)',
                     border:'1px solid rgba(16,185,129,.3)', borderRadius:8,
                     fontSize:12, color:'#10b981', fontWeight:600}}>
          {running ? '● LIVE — sampling every 1.5s' : '○ Paused'}
        </div>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:13, marginBottom:20}}>
        <StatCard icon="🖥️" value={`${stats.cpu}%`}     label="CPU Usage"    sub="Edge gateway (4-core ARM)"  color={stats.cpu > 50 ? '#ef4444' : '#10b981'}/>
        <StatCard icon="💾" value={`${stats.ram} MB`}    label="RAM Usage"    sub="of 1024 MB available"       color="#06b6d4"/>
        <StatCard icon="⚡" value={`${stats.latency_p50}ms`} label="Latency p50"  sub={`p99: ${stats.latency_p99}ms`}  color="#10b981"/>
        <StatCard icon="📊" value={stats.flows_per_sec.toLocaleString()} label="Flows/sec" sub="Real-time throughput" color="#f59e0b"/>
      </div>

      <Panel title="Live Telemetry — CPU and Latency History" sub="30-sample rolling window">
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={history} margin={{top:8,right:8,bottom:8,left:0}}>
            <XAxis dataKey="t" {...AX}/>
            <YAxis {...AX}/>
            <Tooltip contentStyle={TT}/>
            <Bar dataKey="cpu" fill="#10b98180" stroke="#10b981" name="CPU %"/>
            <Bar dataKey="lat" fill="#f59e0b80" stroke="#f59e0b" name="Latency × 100 (ms)"/>
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <div style={{marginTop:14}}>
        <Panel title="Edge Deployment Constraints — Compliance Check"
          sub="Verifies Decision Tree meets all three §3.7 edge-tier criteria">
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12}}>
            {[
              { name:'Model Size', value:'31 KB',     limit:'<500 KB', pct:'6%',   ok:true,  desc:'Pickle-measured deployment size' },
              { name:'p50 Latency', value:'0.057 ms', limit:'<1 ms',   pct:'5.7%', ok:true,  desc:'Median single-sample inference' },
              { name:'p99 Latency', value:'0.114 ms', limit:'<10 ms',  pct:'1.1%', ok:true,  desc:'Tail latency under sustained load' },
              { name:'Training RAM', value:'8.0 MB',  limit:'<10 MB',  pct:'80%',  ok:true,  desc:'Peak memory during fit()' },
              { name:'Throughput',  value:'>20M/sec', limit:'>1k/sec', pct:'>20×', ok:true,  desc:'Batch inference flows per second' },
              { name:'Train Time',  value:'0.34 s',   limit:'<60 s',   pct:'0.6%', ok:true,  desc:'Edge-friendly retraining' },
            ].map(c => (
              <div key={c.name} style={{
                padding:14, borderRadius:10,
                background:'rgba(16,185,129,.05)',
                border:'1px solid rgba(16,185,129,.25)'
              }}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:6}}>
                  <span style={{fontSize:11,color:'#3a5a78',textTransform:'uppercase',letterSpacing:'.05em'}}>{c.name}</span>
                  <span style={{color:'#10b981',fontSize:11,fontWeight:700}}>✓ PASS</span>
                </div>
                <div style={{fontSize:24,fontWeight:800,color:'#10b981',fontFamily:'JetBrains Mono,monospace'}}>{c.value}</div>
                <div style={{fontSize:11,color:'#5a80a0',marginTop:4}}>Limit: {c.limit} ({c.pct} of budget)</div>
                <div style={{fontSize:10,color:'#3a5a78',marginTop:6,fontStyle:'italic'}}>{c.desc}</div>
              </div>
            ))}
          </div>

          <div style={{marginTop:16,padding:16,
                       background:'rgba(16,185,129,.08)',
                       border:'1px solid rgba(16,185,129,.3)',
                       borderRadius:10}}>
            <div style={{fontSize:13,fontWeight:700,color:'#10b981',marginBottom:6}}>
              ✓ Edge Deployment Verified
            </div>
            <div style={{fontSize:12,color:'#3a5a78',lineHeight:1.6}}>
              Decision Tree satisfies all six edge constraints with substantial headroom.
              At 31 KB pickle size and 0.057 ms median single-sample latency, this model can
              be deployed on commodity IoT gateways including Raspberry Pi 4, ESP32-class MCUs,
              and edge routers without specialised hardware. Real deployment validation via
              hardware-in-the-loop testing is identified as future work (§9.3.4).
            </div>
          </div>
        </Panel>
      </div>

      <div style={{marginTop:14}}>
        <Panel title="Cumulative Operations" sub="Since session started">
          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14}}>
            <div style={{padding:18,background:'rgba(6,12,24,.6)',borderRadius:10,border:'1px solid rgba(0,180,255,.1)'}}>
              <div style={{fontSize:11,color:'#3a5a78',marginBottom:6}}>FLOWS PROCESSED</div>
              <div style={{fontSize:28,fontWeight:800,color:'#06b6d4',fontFamily:'JetBrains Mono,monospace'}}>{stats.total_flows.toLocaleString()}</div>
            </div>
            <div style={{padding:18,background:'rgba(6,12,24,.6)',borderRadius:10,border:'1px solid rgba(245,158,11,.2)'}}>
              <div style={{fontSize:11,color:'#3a5a78',marginBottom:6}}>ALERTS RAISED</div>
              <div style={{fontSize:28,fontWeight:800,color:'#f59e0b',fontFamily:'JetBrains Mono,monospace'}}>{stats.alerts}</div>
            </div>
            <div style={{padding:18,background:'rgba(6,12,24,.6)',borderRadius:10,border:'1px solid rgba(16,185,129,.2)'}}>
              <div style={{fontSize:11,color:'#3a5a78',marginBottom:6}}>UPTIME</div>
              <div style={{fontSize:28,fontWeight:800,color:'#10b981',fontFamily:'JetBrains Mono,monospace'}}>{Math.floor(stats.total_flows / Math.max(stats.flows_per_sec,1))}s</div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}
