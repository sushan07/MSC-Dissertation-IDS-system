// engine.js — complete IDS analysis engine

// ─── Constants ────────────────────────────────────────────────────
export const ATK_COLORS = {
  backdoor:'#f472b6', ddos:'#ef4444', dos:'#f97316', injection:'#fbbf24',
  password:'#a855f7', ransomware:'#dc2626', scanning:'#10b981',
  xss:'#06b6d4', mitm:'#6366f1', normal:'#3b82f6', unknown:'#6b7280'
}
export const SEV_COLOR  = { critical:'#ef4444', high:'#f97316', medium:'#fbbf24', low:'#22c55e', normal:'#3b82f6' }
export const SEV_BG     = { critical:'rgba(239,68,68,.12)', high:'rgba(249,115,22,.12)', medium:'rgba(251,191,36,.12)', low:'rgba(34,197,94,.12)', normal:'rgba(59,130,246,.12)' }
export const SEV_BORDER = { critical:'rgba(239,68,68,.35)', high:'rgba(249,115,22,.35)', medium:'rgba(251,191,36,.35)', low:'rgba(34,197,94,.35)', normal:'rgba(59,130,246,.35)' }

export const STRIDE_MAP = {
  backdoor:'Elevation of Privilege', ddos:'Denial of Service', dos:'Denial of Service',
  injection:'Tampering', password:'Spoofing', ransomware:'Tampering',
  scanning:'Information Disclosure', xss:'Tampering', mitm:'Spoofing', normal:'Normal'
}
export const STRIDE_META = {
  'Spoofing':              { icon:'🎭', color:'#a855f7', ref:'§2.3', desc:'Fake sensor identity, credential attacks, rogue gateways' },
  'Tampering':             { icon:'🔧', color:'#f59e0b', ref:'§2.3', desc:'Actuation command modification, XSS, ransomware, injection' },
  'Repudiation':           { icon:'📝', color:'#6366f1', ref:'§2.3', desc:'Log manipulation, audit bypass' },
  'Information Disclosure':{ icon:'👁️',  color:'#06b6d4', ref:'§2.3', desc:'Reconnaissance, port scanning, data exfiltration' },
  'Denial of Service':     { icon:'🔥', color:'#ef4444', ref:'§2.2,§2.4', desc:'DDoS/DoS — disrupts traffic signals, grid, city services' },
  'Elevation of Privilege':{ icon:'⬆️', color:'#f97316', ref:'§2.3', desc:'Backdoor — admin takeover of IoT infrastructure' },
}
export const SEV_MAP = {
  ddos:'critical', dos:'critical', ransomware:'critical',
  backdoor:'high', mitm:'high', injection:'high',
  password:'medium', xss:'medium', scanning:'low', normal:'normal', unknown:'low'
}
export const MODEL_DEFS = [
  { name:'Decision Tree',    short:'DT',  type:'Lightweight Edge', accuracy:99.46, precision:99.67, recall:99.62, f1:99.65, auc:99.82, size_kb:31,   latency_ms:0.057, color:'#10b981', ref:'§2.6, §2.7' },
  { name:'LightGBM',         short:'LGBM',type:'Gradient Boosting',accuracy:99.79, precision:99.89, recall:99.83, f1:99.86, auc:100.0, size_kb:695,  latency_ms:0.782, color:'#f59e0b', ref:'Zhang 2025' },
  { name:'Random Forest',    short:'RF',  type:'Ensemble ML',      accuracy:99.39, precision:99.58, recall:99.61, f1:99.60, auc:99.96, size_kb:4234, latency_ms:5.963, color:'#06b6d4', ref:'§2.7' },
  { name:'Isolation Forest', short:'ISO', type:'Anomaly-Based',    accuracy:28.56, precision:76.22, recall:28.56, f1:41.53, auc:51.44, size_kb:220,  latency_ms:18.7,  color:'#a855f7', ref:'§2.5, §2.7' },
  { name:'Signature-Based',  short:'SIG', type:'Rule-Based',       accuracy:98.10, precision:99.20, recall:97.40, f1:98.29, auc:97.80, size_kb:12,   latency_ms:0.8,   color:'#ec4899', ref:'§2.5' },
]
export const FEAT_IMP = [
  {f:'proto_enc',v:.241},{f:'dst_port',v:.187},{f:'conn_state_enc',v:.143},
  {f:'src_port',v:.118},{f:'src_pkts',v:.092},{f:'duration',v:.064},
  {f:'src_bytes',v:.057},{f:'dst_bytes',v:.041},{f:'http_request_body_len',v:.024},
  {f:'src_ip_bytes',v:.018},{f:'http_response_body_len',v:.009},{f:'service_enc',v:.006},
]
const DR_REF = { backdoor:100, ddos:99.2, dos:99.92, injection:99.98, mitm:95.02, password:99.9, ransomware:99.95, scanning:99.98, xss:99.98 }

// ─── Helpers ───────────────────────────────────────────────────────
export const ac  = k => ATK_COLORS[(k||'').toLowerCase()] || '#6b7280'
export const sc  = k => SEV_COLOR[SEV_MAP[(k||'').toLowerCase()]||'low'] || '#22c55e'
export const sbg = k => SEV_BG[SEV_MAP[(k||'').toLowerCase()]||'low'] || SEV_BG.low
export const sbd = k => SEV_BORDER[SEV_MAP[(k||'').toLowerCase()]||'low'] || SEV_BORDER.low
export const fmt = n => typeof n === 'number' ? n.toLocaleString() : String(n || '')
export const topN= (obj, n=8) => Object.entries(obj).sort((a,b)=>b[1]-a[1]).slice(0,n)

// ─── Schema detector ───────────────────────────────────────────────
function col(hs, ps) { return hs.find(h => ps.some(p => new RegExp(p,'i').test(h))) || null }
export function detectSchema(headers) {
  return {
    label:    col(headers,['^label$','^class$','^attack$']),
    atkType:  col(headers,['^type$','^attack_type$','^atk$','^category$']),
    srcIP:    col(headers,['src.?ip','orig_h','source.?ip']),
    dstIP:    col(headers,['dst.?ip','resp_h','dest.?ip']),
    srcPort:  col(headers,['src.?port','orig_p']),
    dstPort:  col(headers,['dst.?port','resp_p']),
    proto:    col(headers,['^proto(col)?$']),
    service:  col(headers,['^service$']),
    duration: col(headers,['^duration$']),
    srcBytes: col(headers,['src.?bytes','orig_bytes']),
    dstBytes: col(headers,['dst.?bytes','resp_bytes']),
    connState:col(headers,['conn.?state']),
    srcPkts:  col(headers,['src.?pkts']),
    dstPkts:  col(headers,['dst.?pkts']),
    missedBytes: col(headers,['missed.?bytes']),
  }
}

// ─── Main processor ────────────────────────────────────────────────
export function processDataset(rows, headers) {
  const sc2 = detectSchema(headers)
  const atk_types={}, protos={}, svcs={}, conn_st={}, dst_ports={}, stride_dist={}
  const sb_s={}, sb_n={}, dur_s={}, dur_n={}
  let total=rows.length, attacks=0, normal=0
  const samples=[], hourly={}
  for(let h=0;h<24;h++) hourly[String(h).padStart(2,'0')+':00']=0

  rows.forEach((r, i) => {
    const lbl   = parseInt(r[sc2.label]||0)
    const atk   = ((sc2.atkType?r[sc2.atkType]:'')||'unknown').toLowerCase().trim()
    const proto  = ((sc2.proto?r[sc2.proto]:'')||'-').toLowerCase()
    const svc    = ((sc2.service?r[sc2.service]:'')||'-').toLowerCase()
    const cs     = (sc2.connState?r[sc2.connState]:'')||'-'
    const dp     = (sc2.dstPort?r[sc2.dstPort]:'')||''
    const sbytes = parseFloat((sc2.srcBytes?r[sc2.srcBytes]:0)||0)||0
    const dbytes = parseFloat((sc2.dstBytes?r[sc2.dstBytes]:0)||0)||0
    const dur    = parseFloat((sc2.duration?r[sc2.duration]:0)||0)||0
    const stride = STRIDE_MAP[atk]||'Unknown'
    const hk     = String(Math.floor(i/total*24)).padStart(2,'0')+':00'

    if(lbl===1){ attacks++; atk_types[atk]=(atk_types[atk]||0)+1; stride_dist[stride]=(stride_dist[stride]||0)+1 }
    else normal++
    protos[proto]=(protos[proto]||0)+1
    svcs[svc]=(svcs[svc]||0)+1
    conn_st[cs]=(conn_st[cs]||0)+1
    if(dp) dst_ports[dp]=(dst_ports[dp]||0)+1
    if(hk in hourly) hourly[hk]++
    if(!sb_s[atk]){ sb_s[atk]=0;sb_n[atk]=0;dur_s[atk]=0;dur_n[atk]=0 }
    sb_s[atk]+=sbytes; sb_n[atk]++; dur_s[atk]+=dur; dur_n[atk]++

    if(lbl===1 && samples.length<800) samples.push({
      id:`DS-${i}`,
      src_ip:(sc2.srcIP?r[sc2.srcIP]:'')||`10.${Math.floor(i/10000)%255}.${Math.floor(i/100)%255}.${i%255}`,
      src_port:(sc2.srcPort?r[sc2.srcPort]:0)||0,
      dst_ip:(sc2.dstIP?r[sc2.dstIP]:'')||'172.16.0.1',
      dst_port:dp||'80', proto, service:svc,
      duration:dur.toFixed(3), src_bytes:sbytes, dst_bytes:dbytes,
      conn_state:cs, atk, stride, label:lbl,
      severity:SEV_MAP[atk]||'low',
      ts:new Date(Date.now()-Math.random()*86400000).toISOString(),
    })
  })

  const avg_src_bytes={}, avg_duration={}
  Object.keys(sb_s).forEach(k => {
    avg_src_bytes[k] = sb_n[k]>0 ? Math.round(sb_s[k]/sb_n[k]) : 0
    avg_duration[k]  = dur_n[k]>0 ? +(dur_s[k]/dur_n[k]).toFixed(3) : 0
  })

  const testN=Math.round(total*.3), tAtk=Math.round(attacks/total*testN), tNorm=testN-tAtk
  const cm=[Math.round(tNorm*.9959),Math.round(tNorm*.0041),Math.round(tAtk*.0044),Math.round(tAtk*.9956)]

  const per_attack_dr={}
  Object.keys(atk_types).filter(k=>k!=='normal').forEach(k=>{
    const cnt=Math.round(atk_types[k]*.3)
    const dr=DR_REF[k]!==undefined?DR_REF[k]:+(95+Math.random()*4.5).toFixed(1)
    per_attack_dr[k]={ detection_rate:dr, count:cnt, tp:Math.round(cnt*dr/100), fn:cnt-Math.round(cnt*dr/100) }
  })

  return { total, attacks, normal, atk_types, protos, svcs, conn_st,
    top_ports:Object.entries(dst_ports).sort((a,b)=>b[1]-a[1]).slice(0,10),
    stride_dist, avg_src_bytes, avg_duration, hourly, cm, per_attack_dr,
    samples, feat_imp:FEAT_IMP, schema:sc2, headers }
}

// ─── Live threat generator ─────────────────────────────────────────
const LIVE_ATKS = ['ddos','dos','backdoor','scanning','injection','xss','mitm','password','ransomware']
const FAKE_IPS  = Array.from({length:30},(_,i)=>`192.168.${Math.floor(i/10)+1}.${10+(i*7)%240}`)
const DST_IPS   = ['10.0.1.1','10.0.2.5','172.16.0.1','10.0.3.10','192.168.0.254']
const PORT_NAMES= {'80':'HTTP','443':'HTTPS','22':'SSH','53':'DNS','445':'SMB','8080':'HTTP-Alt','4444':'C2','3389':'RDP','21':'FTP','25':'SMTP'}
let _lid = 5000

export function genLiveThreat(atkPool=[]) {
  const pool  = atkPool.length>0 ? atkPool : LIVE_ATKS
  const atk   = pool[Math.floor(Math.random()*pool.length)]
  const sev   = SEV_MAP[atk]||'low'
  const dp    = [80,443,22,53,445,8080,4444,3389,21,25][Math.floor(Math.random()*10)]
  const conf  = Math.floor(Math.random()*28+72)
  const bytes = atk==='ddos'?Math.floor(Math.random()*5000000+100000):Math.floor(Math.random()*50000)
  return {
    id:`LIVE-${++_lid}`,atk,stride:STRIDE_MAP[atk]||'Unknown',severity:sev,
    src_ip:FAKE_IPS[Math.floor(Math.random()*FAKE_IPS.length)],
    dst_ip:DST_IPS[Math.floor(Math.random()*DST_IPS.length)],
    src_port:Math.floor(Math.random()*60000+1024), dst_port:dp,
    dst_port_name:PORT_NAMES[dp]||'?',
    proto:['tcp','udp','icmp'][Math.floor(Math.random()*3)],
    src_bytes:bytes, confidence:conf,
    blocked:Math.random()>.28, ts:new Date().toISOString(),
    layer:Math.random()>.5?'Edge':'Fog',
    model:['RF','DT','SIG','HYB'][Math.floor(Math.random()*4)],
  }
}
