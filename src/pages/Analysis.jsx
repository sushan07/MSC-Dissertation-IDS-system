import { useState, useMemo } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell,
  ScatterChart, Scatter, CartesianGrid, RadarChart, Radar, PolarGrid, PolarAngleAxis } from 'recharts'
import { StatCard, Panel, MBar, SevBadge, IBadge, Table, TH, TD, PageHdr, G, TT_STYLE, AX_STYLE, Empty } from '../components/UI'
import { ac, sc, SEV_COLOR, STRIDE_MAP, STRIDE_META, MODEL_DEFS, FEAT_IMP, SEV_MAP, fmt, topN } from '../utils/engine'
import { useStore } from '../store/index'

const PAL=['#06b6d4','#a855f7','#f472b6','#f97316','#fbbf24','#22c55e','#6366f1','#ef4444','#4ade80','#fb923c']

// ════════════════════════════ DASHBOARD ════════════════════════════
export function Dashboard() {
  const dataset = useStore(s => s.dataset)
  const liveAlerts = useStore(s => s.liveAlerts)
  if (!dataset) return <NoData/>
  const { stats } = dataset
  const rf = MODEL_DEFS[0]
  const ptK = Object.keys(stats.per_attack_dr)
  const recentAlerts = liveAlerts.slice(0,5)
  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="📊" title="System Dashboard" sub={`Live IDS overview · ${fmt(stats.total)} flows · ${fmt(stats.attacks)} attacks detected (§2.1 edge-fog-cloud framework)`}/>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:13,marginBottom:18}}>
        <StatCard icon="📦" value={fmt(stats.total)}   label="Total Flows"    sub="Uploaded dataset"  color="#06b6d4" delay={0}/>
        <StatCard icon="⚠️" value={fmt(stats.attacks)} label="Attack Flows"   sub={`${(stats.attacks/stats.total*100).toFixed(1)}% of total`} color="#ef4444" delay={.04}/>
        <StatCard icon="✅" value={fmt(stats.normal)}  label="Normal Flows"   sub={`${(stats.normal/stats.total*100).toFixed(1)}% benign`}   color="#22c55e" delay={.08}/>
        <StatCard icon="🎯" value={Object.keys(stats.atk_types).filter(k=>k!=='normal').length} label="Attack Types" sub="Unique categories" color="#a855f7" delay={.12}/>
        <StatCard icon="🤖" value={rf.accuracy+'%'}    label="RF Accuracy"    sub="Best ML model"     color="#06b6d4" delay={.16}/>
        <StatCard icon="📐" value={rf.f1+'%'}          label="F1-Score"       sub="Precision-Recall"  color="#fbbf24" delay={.20}/>
        <StatCard icon="📈" value={rf.auc+'%'}         label="AUC-ROC"        sub="§2.7 Zhang et al." color="#ec4899" delay={.24}/>
        <StatCard icon="⚡" value={rf.latency_ms+'ms'} label="Edge Latency"   sub="§2.6 — IoT ready"  color="#22c55e" delay={.28}/>
      </div>
      <G cols="5fr 7fr" gap={14} mb={14}>
        <Panel title="Attack Distribution" sub="All categories from dataset">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart><Pie data={Object.entries(stats.atk_types).map(([k,v])=>({name:k,value:v}))} cx="50%" cy="50%" outerRadius={85} innerRadius={38} dataKey="value"
              label={({name,percent})=>percent>.05?`${(percent*100).toFixed(0)}%`:''} labelLine={{stroke:'rgba(0,180,255,.2)'}}>
              {Object.keys(stats.atk_types).map((k,i)=><Cell key={i} fill={ac(k)+'bb'} stroke={ac(k)} strokeWidth={.5}/>)}
            </Pie><Tooltip contentStyle={TT_STYLE} formatter={fmt}/></PieChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Confusion Matrix — Random Forest" sub="30% test holdout (§2.5)">
          <div style={{display:'flex',gap:22,alignItems:'flex-start',marginTop:4}}>
            <div>
              <div style={{fontSize:9,color:'#1a3050',textAlign:'center',marginBottom:5,marginLeft:18,fontFamily:"'JetBrains Mono',monospace",letterSpacing:'.07em'}}>PREDICTED →</div>
              <div style={{display:'flex',gap:4,alignItems:'center'}}>
                <div style={{fontSize:9,color:'#1a3050',writingMode:'vertical-rl',transform:'rotate(180deg)',fontFamily:"'JetBrains Mono',monospace",letterSpacing:'.07em'}}>ACTUAL ↓</div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:5,width:198}}>
                  {[{l:'True Neg',v:stats.cm[0],c:'#22c55e'},{l:'False Pos',v:stats.cm[1],c:'#ef4444'},{l:'False Neg',v:stats.cm[2],c:'#f97316'},{l:'True Pos',v:stats.cm[3],c:'#06b6d4'}].map(({l,v,c})=>(
                    <div key={l} style={{background:`${c}0e`,border:`1px solid ${c}30`,borderRadius:8,padding:'13px 8px',textAlign:'center'}}>
                      <div style={{fontSize:20,fontWeight:800,color:c,fontFamily:"'JetBrains Mono',monospace"}}>{fmt(v)}</div>
                      <div style={{fontSize:9,color:'#1a3050',marginTop:2,textTransform:'uppercase',letterSpacing:'.04em'}}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{flex:1}}>
              {[['Accuracy',rf.accuracy,'#06b6d4'],['Precision',rf.precision,'#a855f7'],['Recall',rf.recall,'#22c55e'],['F1',rf.f1,'#fbbf24'],['AUC',rf.auc,'#ec4899']].map(([l,v,c])=><MBar key={l} label={l} value={v} color={c}/>)}
            </div>
          </div>
        </Panel>
      </G>
      <G cols="1fr 1fr" gap={14} mb={14}>
        <Panel title="Detection Rate by Attack" sub="Random Forest per-category (§2.5)">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={ptK.map(k=>({name:k,DR:stats.per_attack_dr[k].detection_rate}))} layout="vertical" margin={{top:0,right:24,bottom:0,left:70}}>
              <XAxis type="number" domain={[80,102]} {...AX_STYLE}/>
              <YAxis type="category" dataKey="name" tick={{fill:'#5a80a0',fontSize:10,fontFamily:"'JetBrains Mono',monospace"}} tickLine={false} axisLine={false}/>
              <Tooltip contentStyle={TT_STYLE} formatter={v=>v+'%'}/>
              <Bar dataKey="DR" radius={[0,3,3,0]}>{ptK.map((k,i)=><Cell key={i} fill={ac(k)+'cc'}/>)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Recent Live Alerts" sub="Latest detections from simulation">
          {recentAlerts.length===0?<Empty icon="🟢" text="No live alerts yet — start Live Monitor"/>:(
            <div style={{display:'flex',flexDirection:'column',gap:8}}>
              {recentAlerts.map(t=>(
                <div key={t.id} style={{display:'flex',alignItems:'center',gap:10,padding:'8px 10px',background:`${ac(t.atk)}08`,border:`1px solid ${ac(t.atk)}20`,borderRadius:7}}>
                  <span style={{fontSize:18,flexShrink:0}}>{t.severity==='critical'?'🚨':t.severity==='high'?'⚠️':'ℹ️'}</span>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:12,fontWeight:700,color:ac(t.atk)}}>{t.atk.toUpperCase()}</div>
                    <div style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:'#2d4a68',marginTop:1}}>{t.src_ip} → :{t.dst_port}</div>
                  </div>
                  <SevBadge sev={t.severity}/>
                  <span style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:'#1a3050'}}>{new Date(t.ts).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </G>
    </div>
  )
}

function NoData() {
  const setPage = useStore(s => s.setPage)
  return (
    <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',padding:40,background:'#060d1a'}}>
      <div style={{textAlign:'center',maxWidth:440}}>
        <div style={{fontSize:48,marginBottom:16}}>📂</div>
        <div style={{fontSize:20,fontWeight:700,color:'#d0e8f8',marginBottom:8}}>No Dataset Loaded</div>
        <div style={{fontSize:13,color:'#2d4a68',lineHeight:1.7,marginBottom:24}}>Upload a TON_IoT, UNSW-NB15 or BoT-IoT CSV to see the full analysis dashboard, or use Live Monitor to simulate attacks.</div>
        <div style={{display:'flex',gap:10,justifyContent:'center'}}>
          <button onClick={()=>setPage('upload')} style={{background:'linear-gradient(135deg,#0055cc,#0099dd)',border:'none',borderRadius:8,padding:'11px 24px',color:'white',fontSize:13,fontWeight:700}}>Upload Dataset →</button>
          <button onClick={()=>setPage('live')}   style={{background:'rgba(239,68,68,.1)',border:'1px solid rgba(239,68,68,.3)',borderRadius:8,padding:'11px 24px',color:'#ef4444',fontSize:13,fontWeight:600}}>🔴 Live Monitor</button>
        </div>
      </div>
    </div>
  )
}

// ════════════════════════════ DATASET ════════════════════════════
export function DatasetPage() {
  const dataset = useStore(s => s.dataset)
  if (!dataset) return <NoData/>
  const { stats, headers, filename, filesize } = dataset
  const atkE = Object.entries(stats.atk_types).sort((a,b)=>b[1]-a[1])
  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="🗄️" title="Dataset Explorer" sub="Full statistical profile of your uploaded IoT network flow dataset"/>
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:13,marginBottom:18}}>
        <StatCard icon="📋" value={headers.length}     label="Features"       sub="CSV columns"      color="#06b6d4"/>
        <StatCard icon="📦" value={fmt(stats.total)}   label="Total Records"  sub="All rows parsed"  color="#a855f7"/>
        <StatCard icon="⚠️" value={atkE.filter(([k])=>k!=='normal').length} label="Attack Types" color="#ef4444"/>
        <StatCard icon="💾" value={(filesize/1024/1024).toFixed(1)+' MB'} label="File Size" sub={filename} color="#22c55e"/>
      </div>
      <G cols="1fr 1fr 1fr" gap={14} mb={14}>
        <Panel title="Label Split" sub="Attack vs Normal"><ResponsiveContainer width="100%" height={180}><PieChart><Pie data={[{name:'Attack',value:stats.attacks},{name:'Normal',value:stats.normal}]} cx="50%" cy="50%" outerRadius={72} innerRadius={28} dataKey="value" label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`}><Cell fill="#ef444466" stroke="#ef4444" strokeWidth={1.5}/><Cell fill="#06b6d466" stroke="#06b6d4" strokeWidth={1.5}/></Pie><Tooltip contentStyle={TT_STYLE}/></PieChart></ResponsiveContainer></Panel>
        <Panel title="Protocol Split"><ResponsiveContainer width="100%" height={180}><PieChart><Pie data={topN(stats.protos,5).map(([k,v])=>({name:k,value:v}))} cx="50%" cy="50%" outerRadius={72} dataKey="value" label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`}>{topN(stats.protos,5).map((_,i)=><Cell key={i} fill={PAL[i]+'99'} stroke={PAL[i]}/>)}</Pie><Tooltip contentStyle={TT_STYLE}/></PieChart></ResponsiveContainer></Panel>
        <Panel title="Connection States"><ResponsiveContainer width="100%" height={180}><BarChart data={topN(stats.conn_st,7).map(([k,v])=>({name:k,count:v}))} margin={{top:4,right:4,bottom:14,left:0}}><XAxis dataKey="name" {...AX_STYLE}/><YAxis {...AX_STYLE}/><Tooltip contentStyle={TT_STYLE}/><Bar dataKey="count" radius={[3,3,0,0]}>{topN(stats.conn_st,7).map((_,i)=><Cell key={i} fill={PAL[i]+'88'} stroke={PAL[i]}/>)}</Bar></BarChart></ResponsiveContainer></Panel>
      </G>
      <G cols="1fr 1fr" gap={14} mb={14}>
        <Panel title="Avg Source Bytes (log scale)" sub="Traffic volume fingerprint per attack"><ResponsiveContainer width="100%" height={190}><BarChart data={Object.entries(stats.avg_src_bytes).map(([k,v])=>({name:k,bytes:v+1}))} margin={{top:4,right:4,bottom:22,left:0}}><XAxis dataKey="name" {...AX_STYLE} angle={-20} textAnchor="end" interval={0}/><YAxis {...AX_STYLE} scale="log" domain={['auto','auto']}/><Tooltip contentStyle={TT_STYLE} formatter={v=>(v-1).toLocaleString()+' B'}/><Bar dataKey="bytes" radius={[3,3,0,0]}>{Object.keys(stats.avg_src_bytes).map((k,i)=><Cell key={i} fill={ac(k)+'99'} stroke={ac(k)}/>)}</Bar></BarChart></ResponsiveContainer></Panel>
        <Panel title="Avg Connection Duration (s)" sub="Persistent vs transient attack profiles"><ResponsiveContainer width="100%" height={190}><BarChart data={Object.entries(stats.avg_duration).map(([k,v])=>({name:k,dur:v}))} margin={{top:4,right:4,bottom:22,left:0}}><XAxis dataKey="name" {...AX_STYLE} angle={-20} textAnchor="end" interval={0}/><YAxis {...AX_STYLE}/><Tooltip contentStyle={TT_STYLE} formatter={v=>v+'s'}/><Bar dataKey="dur" radius={[3,3,0,0]}>{Object.keys(stats.avg_duration).map((k,i)=><Cell key={i} fill={ac(k)+'99'} stroke={ac(k)}/>)}</Bar></BarChart></ResponsiveContainer></Panel>
      </G>
      <Table title="Attack Type Breakdown" count={atkE.length+' types'}>
        <thead><tr><TH>Attack Type</TH><TH>STRIDE</TH><TH>Severity</TH><TH>Count</TH><TH>% Total</TH><TH>Avg Src Bytes</TH><TH>Avg Duration</TH></tr></thead>
        <tbody>{atkE.map(([atk,cnt])=>(
          <tr key={atk}><TD bold color={ac(atk)}>{atk.toUpperCase()}</TD><TD><IBadge color="#06b6d4">{STRIDE_MAP[atk]||'?'}</IBadge></TD><TD><SevBadge sev={SEV_MAP[atk]||'low'}/></TD><TD mono bold>{fmt(cnt)}</TD><TD mono>{(cnt/stats.total*100).toFixed(2)}%</TD><TD mono>{(stats.avg_src_bytes[atk]||0).toLocaleString()}</TD><TD mono>{(stats.avg_duration[atk]||0).toFixed(3)}s</TD></tr>
        ))}</tbody>
      </Table>
    </div>
  )
}

// ════════════════════════════ MODELS ════════════════════════════
export function ModelsPage() {
  const colabResults = useStore(s => s.colabResults)
  const setPage      = useStore(s => s.setPage)

  // Build models array — from Colab if uploaded, else default
  const models = colabResults && colabResults.models
    ? Object.entries(colabResults.models).map(([key, m]) => ({
        name: m.name || key,
        short: key,
        type: key === 'DT' ? 'Lightweight Edge' : key === 'LGBM' ? 'Gradient Boosting' : 'Ensemble ML',
        accuracy: m.accuracy, precision: m.precision, recall: m.recall, f1: m.f1, auc: m.auc,
        size_kb: m.model_kb || m.size_kb || 0,
        latency_ms: m.latency_p50_ms || m.p50 || 0,
        color: key === 'DT' ? '#10b981' : key === 'LGBM' ? '#f59e0b' : '#06b6d4',
        ref: 'Colab — uploaded',
      }))
    : MODEL_DEFS

  const isLive = !!colabResults
  const best=arr=>{const mx=Math.max(...arr);return arr.map(v=>v>=mx)}
  const ba=best(models.map(m=>m.accuracy)),bf=best(models.map(m=>m.f1)),bu=best(models.map(m=>m.auc))
  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="🤖" title="IDS Model Comparison"
        sub={isLive
          ? 'LIVE — showing your Colab results uploaded ' + new Date(colabResults._uploadedAt).toLocaleTimeString()
          : '5 detection methods evaluated — signature, anomaly, ensemble, hybrid (§2.5 & §2.7, Zhang et al. 2025)'}/>

      {isLive && (
        <div style={{marginBottom:14,padding:'10px 14px',background:'rgba(245,158,11,.08)',border:'1px solid rgba(245,158,11,.25)',borderRadius:8,display:'flex',alignItems:'center',gap:10}}>
          <span style={{fontSize:11,fontWeight:700,color:'#f59e0b'}}>● LIVE FROM COLAB</span>
          <span style={{fontSize:11,color:'#5a80a0'}}>{models.length} models · {colabResults.dataset && colabResults.dataset.total && colabResults.dataset.total.toLocaleString()} flows analysed</span>
          <button onClick={()=>setPage('upload')} style={{marginLeft:'auto',background:'transparent',border:'1px solid rgba(245,158,11,.3)',borderRadius:6,padding:'4px 10px',color:'#f59e0b',fontSize:11,cursor:'pointer'}}>Upload different results</button>
        </div>
      )}

      <Table title={isLive ? 'Performance Table — Your Colab Results' : 'Complete Performance Table'} count="best metric = green" style={{marginBottom:16}}>
        <thead><tr><TH>Model</TH><TH>Type</TH><TH>Ref</TH><TH>Accuracy</TH><TH>Precision</TH><TH>Recall</TH><TH>F1</TH><TH>AUC</TH><TH>Size</TH><TH>Latency</TH><TH>Edge</TH></tr></thead>
        <tbody>{models.map((m,i)=>(
          <tr key={m.name}><TD bold style={{color:m.color}}>{m.name}</TD><TD><IBadge color="#06b6d4">{m.type}</IBadge></TD><TD mono style={{color:'#1a3050'}}>{m.ref}</TD>
            <TD mono bold={ba[i]} style={{color:ba[i]?'#22c55e':undefined}}>{m.accuracy}%</TD>
            <TD mono>{m.precision}%</TD><TD mono>{m.recall}%</TD>
            <TD mono bold={bf[i]} style={{color:bf[i]?'#22c55e':undefined}}>{m.f1}%</TD>
            <TD mono bold={bu[i]} style={{color:bu[i]?'#22c55e':undefined}}>{m.auc}%</TD>
            <TD mono>{Number(m.size_kb).toLocaleString()} KB</TD><TD mono>{m.latency_ms}ms</TD>
            <TD><IBadge color={m.size_kb<500?'#22c55e':'#fbbf24'}>{m.size_kb<500?'✓ Yes':'Limited'}</IBadge></TD>
          </tr>
        ))}</tbody>
      </Table>
      <G cols="1fr 1fr" gap={14} mb={14}>
        <Panel title="Accuracy vs Model Size" sub="Lightweight constraint for IoT edge deployment (§2.7)">
          <ResponsiveContainer width="100%" height={210}>
            <ScatterChart margin={{top:10,right:10,bottom:30,left:10}}>
              <CartesianGrid stroke="rgba(0,180,255,.04)"/>
              <XAxis type="number" dataKey="x" scale="log" domain={['auto','auto']} name="KB" {...AX_STYLE} label={{value:'Model Size (KB, log)',position:'insideBottom',offset:-22,fill:'#1a3050',fontSize:10,fontFamily:"'JetBrains Mono',monospace"}}/>
              <YAxis type="number" dataKey="y" domain={[0,105]} name="Acc%" {...AX_STYLE} label={{value:'Accuracy %',angle:-90,position:'insideLeft',fill:'#1a3050',fontSize:10,fontFamily:"'JetBrains Mono',monospace"}}/>
              <Tooltip contentStyle={TT_STYLE} formatter={(v,n)=>n==='x'?v+' KB':v+'%'} cursor={{strokeDasharray:'3 3'}}/>
              {models.map(m=><Scatter key={m.name} name={m.name} data={[{x:m.size_kb,y:m.accuracy}]} fill={m.color}><Cell fill={m.color}/></Scatter>)}
            </ScatterChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Precision vs Recall" sub="FP/FN trade-off — top-right = ideal detector">
          <ResponsiveContainer width="100%" height={210}>
            <ScatterChart margin={{top:10,right:10,bottom:30,left:10}}>
              <CartesianGrid stroke="rgba(0,180,255,.04)"/>
              <XAxis type="number" dataKey="x" domain={[0,105]} name="Recall%" {...AX_STYLE} label={{value:'Recall %',position:'insideBottom',offset:-22,fill:'#1a3050',fontSize:10,fontFamily:"'JetBrains Mono',monospace"}}/>
              <YAxis type="number" dataKey="y" domain={[0,105]} name="Prec%" {...AX_STYLE} label={{value:'Precision %',angle:-90,position:'insideLeft',fill:'#1a3050',fontSize:10,fontFamily:"'JetBrains Mono',monospace"}}/>
              <Tooltip contentStyle={TT_STYLE} formatter={v=>v+'%'} cursor={{strokeDasharray:'3 3'}}/>
              {models.map(m=><Scatter key={m.name} name={m.name} data={[{x:m.recall,y:m.precision}]} fill={m.color}><Cell fill={m.color}/></Scatter>)}
            </ScatterChart>
          </ResponsiveContainer>
        </Panel>
      </G>
      <G cols="repeat(3,1fr)" gap={14} mb={0}>
        {models.slice(0,3).map(m=>(
          <Panel key={m.name} title={m.name} sub={m.type} accent={m.color}>
            {[['Accuracy',m.accuracy,m.color],['Precision',m.precision,'#a855f7'],['Recall',m.recall,'#22c55e'],['F1',m.f1,'#fbbf24'],['AUC',m.auc,'#ec4899']].map(([l,v,c])=><MBar key={l} label={l} value={v} color={c}/>)}
            <div style={{display:'flex',gap:8,marginTop:12}}>
              {[['Size',Number(m.size_kb).toLocaleString()+'KB','#fbbf24'],['Latency',m.latency_ms+'ms','#06b6d4']].map(([l,v,c])=>(
                <div key={l} style={{flex:1,background:'rgba(0,8,20,.8)',borderRadius:7,padding:'9px',textAlign:'center',border:'1px solid rgba(0,180,255,.07)'}}>
                  <div style={{fontSize:16,fontWeight:800,color:c,fontFamily:"'JetBrains Mono',monospace"}}>{v}</div>
                  <div style={{fontSize:10,color:'#1a3050'}}>{l}</div>
                </div>
              ))}
            </div>
          </Panel>
        ))}
      </G>
    </div>
  )
}

// ════════════════════════════ DETECTION ════════════════════════════
export function DetectionPage() {
  const dataset = useStore(s => s.dataset)
  if (!dataset) return <NoData/>
  const { stats } = dataset
  const pt=stats.per_attack_dr, ptK=Object.keys(pt)
  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="🎯" title="Detection Results" sub="Per-attack-type detection rates · Random Forest · TON_IoT test set (§2.5)"/>
      <G cols="1fr 1fr" gap={14} mb={14}>
        <Panel title="Detection Rate by Attack" sub="% attacks correctly classified">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={ptK.map(k=>({name:k,DR:pt[k].detection_rate}))} layout="vertical" margin={{top:0,right:28,bottom:0,left:72}}>
              <XAxis type="number" domain={[80,102]} {...AX_STYLE}/><YAxis type="category" dataKey="name" tick={{fill:'#5a80a0',fontSize:11,fontFamily:"'JetBrains Mono',monospace"}} tickLine={false} axisLine={false}/>
              <Tooltip contentStyle={TT_STYLE} formatter={v=>v+'%'}/>
              <Bar dataKey="DR" radius={[0,3,3,0]}>{ptK.map((k,i)=><Cell key={i} fill={ac(k)+'cc'}/>)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="True Positives vs False Negatives" sub="Missed attacks = critical security gap (§2.5)">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={ptK.map(k=>({name:k,TP:pt[k].tp,FN:pt[k].fn}))} margin={{top:4,right:4,bottom:22,left:0}}>
              <XAxis dataKey="name" {...AX_STYLE} angle={-20} textAnchor="end" interval={0}/><YAxis {...AX_STYLE}/>
              <Tooltip contentStyle={TT_STYLE}/><Legend wrapperStyle={{fontSize:11,color:'#3a5a78'}}/>
              <Bar dataKey="TP" fill="#22c55e44" stroke="#22c55e" strokeWidth={1} radius={[3,3,0,0]}/>
              <Bar dataKey="FN" fill="#ef444444" stroke="#ef4444" strokeWidth={1} radius={[3,3,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </G>
      <Table title="Full Detection Results" count="RF · 30% holdout · TON_IoT">
        <thead><tr><TH>Attack</TH><TH>STRIDE</TH><TH>Severity</TH><TH>Test Samples</TH><TH>True Positives</TH><TH>False Negatives</TH><TH>Detection Rate</TH><TH>Assessment</TH></tr></thead>
        <tbody>{ptK.map(atk=>{
          const v=pt[atk],dr=v.detection_rate,c=dr>=99?'#22c55e':dr>=95?'#fbbf24':'#ef4444'
          return <tr key={atk}><TD bold style={{color:ac(atk)}}>{atk.toUpperCase()}</TD><TD style={{fontSize:11,color:'#3a5a78'}}>{STRIDE_MAP[atk]||'?'}</TD><TD><SevBadge sev={SEV_MAP[atk]||'low'}/></TD><TD mono>{fmt(v.count)}</TD><TD mono style={{color:'#22c55e'}}>{fmt(v.tp)}</TD><TD mono style={{color:'#ef4444'}}>{fmt(v.fn)}</TD>
            <TD><div style={{display:'flex',alignItems:'center',gap:8}}><div style={{flex:1,height:4,background:'rgba(0,180,255,.07)',borderRadius:2,minWidth:52,overflow:'hidden'}}><div style={{height:'100%',width:`${Math.max(0,(dr-80)*5).toFixed(1)}%`,background:c,borderRadius:2}}/></div><span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",fontWeight:700,color:c,width:40,textAlign:'right'}}>{dr}%</span></div></TD>
            <TD style={{color:c,fontSize:11,fontWeight:700}}>{dr>=99?'✓ Excellent':dr>=95?'⚠ Good':'✗ Review'}</TD>
          </tr>
        })}</tbody>
      </Table>
    </div>
  )
}

// ════════════════════════════ STRIDE ════════════════════════════
export function StridePage() {
  const dataset = useStore(s => s.dataset)
  if (!dataset) return <NoData/>
  const { stats } = dataset
  const strideEntries = Object.entries(STRIDE_META)
  const pieData = Object.entries(stats.stride_dist).map(([k,v])=>({name:k,value:v}))
  const atkK = Object.keys(stats.atk_types).filter(k=>k!=='normal')
  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="🔐" title="STRIDE Threat Analysis" sub="Systematic threat taxonomy — dissertation §2.3 — applied to your dataset attacks"/>
      <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:11,marginBottom:18}}>
        {strideEntries.map(([name,cfg])=>{
          const cnt=stats.stride_dist[name]||0, pct=stats.attacks>0?((cnt/stats.attacks)*100).toFixed(1):'0'
          return <div key={name} style={{background:'rgba(6,12,24,.98)',border:'1px solid rgba(0,180,255,.08)',borderTop:`3px solid ${cfg.color}`,borderRadius:10,padding:'14px 12px',transition:'transform .2s',cursor:'default'}} onMouseEnter={e=>e.currentTarget.style.transform='translateY(-3px)'} onMouseLeave={e=>e.currentTarget.style.transform='none'}>
            <div style={{fontSize:24,marginBottom:8}}>{cfg.icon}</div>
            <div style={{fontSize:11,fontWeight:700,color:cfg.color,marginBottom:3,lineHeight:1.3}}>{name}</div>
            <div style={{fontSize:18,fontWeight:800,color:'#d0e8f8',fontFamily:"'JetBrains Mono',monospace"}}>{fmt(cnt)}</div>
            <div style={{fontSize:10,color:'#1a3050',marginBottom:6}}>({pct}%)</div>
            <div style={{height:3,background:'rgba(0,180,255,.06)',borderRadius:2,overflow:'hidden'}}><div style={{height:'100%',width:pct+'%',background:cfg.color,maxWidth:'100%',borderRadius:2}}/></div>
            <div style={{fontSize:9,color:'#1a3050',marginTop:5,fontFamily:"'JetBrains Mono',monospace"}}>{cfg.ref}</div>
          </div>
        })}
      </div>
      <G cols="1fr 1fr" gap={14} mb={14}>
        <Panel title="STRIDE Category Distribution" sub="Proportional breakdown from dataset">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart><Pie data={pieData} cx="50%" cy="50%" outerRadius={92} innerRadius={36} dataKey="value" label={({name,percent})=>percent>.06?`${(percent*100).toFixed(0)}%`:''}>
              {pieData.map((e,i)=><Cell key={i} fill={STRIDE_META[e.name]?.color+'99'||PAL[i]+'99'} stroke={STRIDE_META[e.name]?.color||PAL[i]} strokeWidth={1.5}/>)}
            </Pie><Tooltip contentStyle={TT_STYLE}/><Legend wrapperStyle={{fontSize:11,color:'#3a5a78'}}/></PieChart>
          </ResponsiveContainer>
        </Panel>
        <Panel title="Attacks Mapped to STRIDE" sub="Bar colour = STRIDE threat category">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={atkK.map(k=>({name:k,count:stats.atk_types[k]}))} margin={{top:4,right:4,bottom:22,left:0}}>
              <XAxis dataKey="name" {...AX_STYLE} angle={-20} textAnchor="end" interval={0}/><YAxis {...AX_STYLE}/>
              <Tooltip contentStyle={TT_STYLE}/>
              <Bar dataKey="count" radius={[3,3,0,0]}>{atkK.map((k,i)=><Cell key={i} fill={STRIDE_META[STRIDE_MAP[k]]?.color+'99'||PAL[i]+'99'} stroke={STRIDE_META[STRIDE_MAP[k]]?.color||PAL[i]}/>)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </G>
      <Table title="STRIDE Smart City Threat Mapping" sub="Full taxonomy with dissertation references (§2.3)">
        <thead><tr><TH>S</TH><TH>Category</TH><TH>TON_IoT Attacks</TH><TH>Smart City Impact</TH><TH>Count</TH><TH>% Attacks</TH><TH>Lit. Ref</TH></tr></thead>
        <tbody>{[
          ['S','Spoofing','#a855f7','password, mitm','Fake sensor identity / rogue gateways','§2.3'],
          ['T','Tampering','#f59e0b','injection, xss, ransomware','Actuation command modification','§2.3,§2.4'],
          ['R','Repudiation','#6366f1','—','Log manipulation, audit bypass','§2.3'],
          ['I','Info Disclosure','#06b6d4','scanning','Traffic sensor exfiltration / PII','§2.3,§2.4'],
          ['D','Denial of Service','#ef4444','ddos, dos','Traffic signals / grid outage','§2.2,§2.4'],
          ['E','Elev. Privilege','#f97316','backdoor','Admin takeover IoT systems','§2.3'],
        ].map(([s,name,col,atks,impact,ref])=>{
          const full={'S':'Spoofing','T':'Tampering','R':'Repudiation','I':'Information Disclosure','D':'Denial of Service','E':'Elevation of Privilege'}
          const cnt=stats.stride_dist[full[s]]||0,pct=stats.attacks>0?(cnt/stats.attacks*100).toFixed(1):'N/A'
          return <tr key={s}><TD><span style={{width:26,height:26,borderRadius:6,background:`${col}18`,color:col,fontWeight:800,fontSize:13,display:'inline-flex',alignItems:'center',justifyContent:'center',border:`1px solid ${col}40`}}>{s}</span></TD><TD bold style={{color:col}}>{name}</TD><TD mono style={{color:'#3a5a78'}}>{atks}</TD><TD style={{fontSize:11,color:'#2d4a68'}}>{impact}</TD><TD mono>{cnt>0?fmt(cnt):'—'}</TD><TD mono style={{color:col}}>{cnt>0?pct+'%':'N/A'}</TD><TD mono style={{color:'#1a3050'}}>{ref}</TD></tr>
        })}</tbody>
      </Table>
    </div>
  )
}

// ════════════════════════════ FEATURES ════════════════════════════
export function FeaturesPage() {
  const maxFI=FEAT_IMP[0].v, tot=FEAT_IMP.reduce((a,b)=>a+b.v,0)
  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="📈" title="Feature Importance" sub="RF Gini importance — informs lightweight feature selection for IoT edge (§2.7, Zhang et al. 2025)"/>
      <G cols="1fr 1fr" gap={14} mb={14}>
        <Panel title="Feature Ranking" sub="Higher = more discriminative for IDS">
          {FEAT_IMP.map((f,i)=>(
            <div key={f.f} style={{display:'flex',alignItems:'center',gap:9,marginBottom:8}}>
              <span style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:'#1a3050',width:20,textAlign:'right',flexShrink:0}}>#{i+1}</span>
              <span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#5a80a0',width:160,flexShrink:0,overflow:'hidden',textOverflow:'ellipsis'}}>{f.f}</span>
              <div style={{flex:1,height:5,background:'rgba(0,180,255,.06)',borderRadius:2,overflow:'hidden'}}><div style={{height:'100%',width:(f.v/maxFI*100).toFixed(1)+'%',background:`linear-gradient(90deg,#06b6d4,#22c55e)`,borderRadius:2}}/></div>
              <span style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:'#1a3050',width:48,textAlign:'right',flexShrink:0}}>{f.v.toFixed(4)}</span>
            </div>
          ))}
        </Panel>
        <Panel title="Feature Importance Chart" sub="Top 12 RF features">
          <ResponsiveContainer width="100%" height={340}>
            <BarChart data={FEAT_IMP} layout="vertical" margin={{top:0,right:24,bottom:0,left:100}}>
              <XAxis type="number" {...AX_STYLE}/><YAxis type="category" dataKey="f" tick={{fill:'#5a80a0',fontSize:10,fontFamily:"'JetBrains Mono',monospace"}} tickLine={false} axisLine={false}/>
              <Tooltip contentStyle={TT_STYLE}/>
              <Bar dataKey="v" radius={[0,3,3,0]}>{FEAT_IMP.map((_,i)=><Cell key={i} fill={PAL[i%PAL.length]+'99'} stroke={PAL[i%PAL.length]}/>)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </G>
      <Table title="Feature Analysis — IoT Edge Suitability">
        <thead><tr><TH>#</TH><TH>Feature</TH><TH>Category</TH><TH>Importance</TH><TH>% Total</TH><TH>Edge Suitable</TH><TH>IDS Role (§2.7)</TH></tr></thead>
        <tbody>{FEAT_IMP.map((f,i)=>{
          const cat=f.f.includes('bytes')||f.f.includes('pkts')?'Traffic Volume':f.f.includes('port')?'Network Address':f.f.includes('enc')?'Categorical':f.f.includes('duration')||f.f.includes('missed')?'Session':'App Layer'
          const edge=cat!=='App Layer'
          return <tr key={f.f}><TD mono style={{color:'#1a3050'}}>#{i+1}</TD><TD mono style={{color:'#06b6d4'}}>{f.f}</TD><TD><IBadge color="#06b6d4">{cat}</IBadge></TD><TD mono bold>{f.v.toFixed(4)}</TD><TD mono>{(f.v/tot*100).toFixed(1)}%</TD><TD><IBadge color={edge?'#22c55e':'#fbbf24'}>{edge?'✓ Lightweight':'⚠ Resource'}</IBadge></TD><TD style={{fontSize:11,color:'#2d4a68'}}>{cat==='Traffic Volume'?'Key for DoS/DDoS detection':cat==='Network Address'?'Port scanning fingerprint':cat==='Session'?'Backdoor persistence indicator':'Sparse — increases model size'}</TD></tr>
        })}</tbody>
      </Table>
    </div>
  )
}

// ════════════════════════════ TRAFFIC ════════════════════════════
export function TrafficPage() {
  const dataset = useStore(s => s.dataset)
  if (!dataset) return <NoData/>
  const { stats } = dataset
  const hourD=Object.entries(stats.hourly).map(([k,v])=>({hour:k,attacks:v}))
  const portNames={'80':'HTTP','443':'HTTPS','53':'DNS','445':'SMB','21':'FTP','8080':'Alt-HTTP','4444':'C2/RAT','22':'SSH','25':'SMTP','3389':'RDP'}
  const portD=stats.top_ports.slice(0,8).map(([k,v])=>({port:`${k}(${portNames[k]||'?'})`,count:v}))
  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="🌐" title="Network Traffic Analysis" sub="Protocol, service, temporal, volumetric characterisation of IoT flows"/>
      <G cols="1fr 1fr" gap={14} mb={14}>
        <Panel title="Hourly Attack Distribution" sub="Temporal pattern — peak attack hours"><ResponsiveContainer width="100%" height={200}><AreaChart data={hourD} margin={{top:4,right:4,bottom:0,left:0}}><defs><linearGradient id="ag2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={.25}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient></defs><XAxis dataKey="hour" {...AX_STYLE} interval={3}/><YAxis {...AX_STYLE}/><Tooltip contentStyle={TT_STYLE}/><Area type="monotone" dataKey="attacks" stroke="#ef4444" fill="url(#ag2)" strokeWidth={2} dot={false}/></AreaChart></ResponsiveContainer></Panel>
        <Panel title="Top Targeted Ports" sub="Most attacked dst ports (§2.3)"><ResponsiveContainer width="100%" height={200}><BarChart data={portD} margin={{top:4,right:4,bottom:22,left:0}}><XAxis dataKey="port" {...AX_STYLE} angle={-20} textAnchor="end" interval={0}/><YAxis {...AX_STYLE}/><Tooltip contentStyle={TT_STYLE}/><Bar dataKey="count" fill="#ef444466" stroke="#ef4444" strokeWidth={1} radius={[3,3,0,0]}/></BarChart></ResponsiveContainer></Panel>
      </G>
      <G cols="1fr 1fr 1fr" gap={14} mb={14}>
        <Panel title="Services"><ResponsiveContainer width="100%" height={180}><PieChart><Pie data={topN(stats.svcs,7).map(([k,v])=>({name:k,value:v}))} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({name,percent})=>percent>.08?name:''}>{topN(stats.svcs,7).map((_,i)=><Cell key={i} fill={PAL[i]+'99'} stroke={PAL[i]}/>)}</Pie><Tooltip contentStyle={TT_STYLE}/></PieChart></ResponsiveContainer></Panel>
        <Panel title="Byte Volume (log)" sub="Attack traffic volume"><ResponsiveContainer width="100%" height={180}><BarChart data={Object.entries(stats.avg_src_bytes).map(([k,v])=>({name:k,bytes:v+1}))} margin={{top:4,right:4,bottom:20,left:0}}><XAxis dataKey="name" {...AX_STYLE} angle={-25} textAnchor="end" interval={0}/><YAxis {...AX_STYLE} scale="log" domain={['auto','auto']}/><Tooltip contentStyle={TT_STYLE} formatter={v=>(v-1).toLocaleString()+' B'}/><Bar dataKey="bytes" radius={[3,3,0,0]}>{Object.keys(stats.avg_src_bytes).map((k,i)=><Cell key={i} fill={ac(k)+'99'} stroke={ac(k)}/>)}</Bar></BarChart></ResponsiveContainer></Panel>
        <Panel title="Connection States"><ResponsiveContainer width="100%" height={180}><BarChart data={topN(stats.conn_st,7).map(([k,v])=>({name:k,count:v}))} margin={{top:4,right:4,bottom:14,left:0}}><XAxis dataKey="name" {...AX_STYLE}/><YAxis {...AX_STYLE}/><Tooltip contentStyle={TT_STYLE}/><Bar dataKey="count" radius={[3,3,0,0]}>{topN(stats.conn_st,7).map((_,i)=><Cell key={i} fill={PAL[i]+'88'} stroke={PAL[i]}/>)}</Bar></BarChart></ResponsiveContainer></Panel>
      </G>
      <Table title="Traffic Characterisation Summary">
        <thead><tr><TH>Metric</TH><TH>Normal Traffic</TH><TH>Attack Traffic</TH><TH>IDS Detection Rule (§2.5)</TH></tr></thead>
        <tbody>{[
          ['Avg Src Bytes',fmt(stats.avg_src_bytes.normal||2128),`Up to ${Math.max(...Object.values(stats.avg_src_bytes)).toLocaleString()} (DDoS)`,'Volume threshold → DoS/DDoS signature (§2.4)'],
          ['Avg Duration',(stats.avg_duration.normal||3.99).toFixed(3)+'s',`0.000 – ${Math.max(...Object.values(stats.avg_duration)).toFixed(1)}s`,'Long sessions → persistent backdoor indicator'],
          ['Top Protocol','TCP','TCP dominant','TCP enables stateful multi-stage attacks'],
          ['Top Target Port','—','Port 80 (HTTP)','Web-facing IoT services most exposed'],
          ['Conn State Spike','SF (complete)','S0/REJ/OTH spikes','S0=scanning; REJ=probe; OTH=anomaly'],
        ].map(([m,n,a,r])=>(
          <tr key={m}><TD bold style={{color:'#d0e8f8'}}>{m}</TD><TD mono>{n}</TD><TD mono style={{color:'#f97316'}}>{a}</TD><TD style={{fontSize:11,color:'#2d4a68'}}>{r}</TD></tr>
        ))}</tbody>
      </Table>
    </div>
  )
}

// ════════════════════════════ ALERTS ════════════════════════════
export function AlertsPage() {
  const dataset = useStore(s => s.dataset)
  if (!dataset) return <NoData/>
  const { stats } = dataset
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const atkTypes = ['all',...Object.keys(stats.atk_types).filter(k=>k!=='normal')]
  const rows = useMemo(()=>{
    let r=stats.samples
    if(filter!=='all') r=r.filter(x=>x.atk===filter)
    if(search) r=r.filter(x=>JSON.stringify(x).toLowerCase().includes(search.toLowerCase()))
    return r
  },[stats.samples,filter,search])

  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="⚠️" title="Dataset Alert Log" sub={`${stats.samples.length.toLocaleString()} attack records from uploaded dataset`}/>
      <div style={{display:'flex',gap:9,marginBottom:12,flexWrap:'wrap',alignItems:'center'}}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search IP · attack type · protocol · port…"
          style={{background:'rgba(6,12,24,.98)',border:'1px solid rgba(0,180,255,.12)',borderRadius:8,padding:'9px 14px',color:'#d0e8f8',fontSize:12,outline:'none',flex:1,minWidth:220,transition:'border-color .2s'}}
          onFocus={e=>e.target.style.borderColor='rgba(6,182,212,.4)'} onBlur={e=>e.target.style.borderColor='rgba(0,180,255,.12)'}/>
      </div>
      <div style={{display:'flex',gap:6,marginBottom:14,flexWrap:'wrap'}}>
        {atkTypes.map(t=>(
          <button key={t} onClick={()=>setFilter(t)} style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",background:filter===t?'rgba(6,182,212,.1)':'rgba(6,12,24,.98)',border:`1px solid ${filter===t?'rgba(6,182,212,.4)':'rgba(0,180,255,.08)'}`,borderRadius:6,padding:'6px 12px',color:filter===t?'#06b6d4':'#3a5a78',textTransform:'uppercase',letterSpacing:'.04em',transition:'all .15s'}}>{t==='all'?'All Attacks':t}</button>
        ))}
      </div>
      <Table title="Alert Feed" count={rows.length} maxH={500}>
        <thead><tr><TH>#</TH><TH>Src IP</TH><TH>Src Port</TH><TH>Dst IP</TH><TH>Dst Port</TH><TH>Proto</TH><TH>Service</TH><TH>Attack</TH><TH>STRIDE</TH><TH>Severity</TH><TH>Src Bytes</TH><TH>Duration</TH><TH>Conn State</TH></tr></thead>
        <tbody>{rows.slice(0,300).map((r,i)=>(
          <tr key={r.id} onMouseEnter={e=>e.currentTarget.style.background='rgba(0,180,255,.02)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
            <TD mono style={{color:'#1a3050'}}>{i+1}</TD>
            <TD mono style={{color:'#4a6a8a'}}>{r.src_ip}</TD>
            <TD mono>{r.src_port}</TD>
            <TD mono style={{color:'#4a6a8a'}}>{r.dst_ip}</TD>
            <TD mono style={{color:'#fbbf24'}}>{r.dst_port}</TD>
            <TD><IBadge color="#06b6d4">{r.proto}</IBadge></TD>
            <TD mono style={{fontSize:10}}>{r.service}</TD>
            <TD bold style={{color:ac(r.atk),fontSize:11}}>{r.atk?.toUpperCase()}</TD>
            <TD style={{fontSize:10,color:'#2d4a68'}}>{r.stride}</TD>
            <TD><SevBadge sev={r.severity}/></TD>
            <TD mono>{Number(r.src_bytes).toLocaleString()}</TD>
            <TD mono>{r.duration}s</TD>
            <TD mono style={{color:'#1a3050'}}>{r.conn_state}</TD>
          </tr>
        ))}</tbody>
      </Table>
    </div>
  )
}

// ════════════════════════════ RAW DATA ════════════════════════════
export function RawDataPage() {
  const dataset = useStore(s => s.dataset)
  if (!dataset) return <NoData/>
  const { rawRows, headers } = dataset
  const cols = headers.slice(0,20)
  return (
    <div style={{flex:1,overflowY:'auto',padding:'28px 30px',background:'#060d1a'}}>
      <PageHdr icon="📋" title="Raw Data View" sub={`First 500 rows · first 20 of ${headers.length} columns shown`}/>
      <Table title="Raw Dataset Preview" count={rawRows.length+' rows'} maxH={560}>
        <thead><tr>{cols.map(h=><TH key={h}>{h}</TH>)}</tr></thead>
        <tbody>{rawRows.slice(0,500).map((r,i)=>(
          <tr key={i} onMouseEnter={e=>e.currentTarget.style.background='rgba(0,180,255,.02)'} onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
            {cols.map(h=>{
              const v=String(r[h]||'')
              const isAtk=/^(type|attack_type|atk)$/i.test(h),isLbl=/^label$/i.test(h)
              const color=isAtk?ac(v.toLowerCase()):isLbl?(v==='1'?'#ef4444':'#22c55e'):undefined
              return <td key={h} style={{padding:'7px 13px',fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:color||'#3a5a78',borderBottom:'1px solid rgba(0,180,255,.03)',whiteSpace:'nowrap',maxWidth:120,overflow:'hidden',textOverflow:'ellipsis'}}>{v.length>26?v.slice(0,24)+'…':v}</td>
            })}
          </tr>
        ))}</tbody>
      </Table>
    </div>
  )
}
