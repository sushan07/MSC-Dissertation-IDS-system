import { useState } from 'react'
import { Shield, Eye, EyeOff, Lock, Mail, AlertCircle, Activity } from 'lucide-react'
import { useStore, DEMO_USERS, ROLES } from '../store/index'

export default function Login() {
  const login = useStore(s => s.login)
  const [email, setEmail]     = useState('')
  const [password, setPass]   = useState('')
  const [showPw, setShowPw]   = useState(false)
  const [err, setErr]         = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedRole, setRole] = useState(null)

  async function handleLogin(e) {
    e.preventDefault()
    setErr(''); setLoading(true)
    await new Promise(r => setTimeout(r, 900))
    const user = DEMO_USERS.find(u => u.email === email.trim() && u.password === password)
    if (user) { login(user) }
    else { setErr('Invalid credentials. Use a quick-access button below.') }
    setLoading(false)
  }

  function quickLogin(user) {
    setEmail(user.email); setPass(user.password); setErr(''); setLoading(true)
    setTimeout(() => { login(user); setLoading(false) }, 700)
  }

  return (
    <div style={{
      minHeight:'100vh', background:'#060d1a',
      display:'flex', alignItems:'center', justifyContent:'center',
      position:'relative', overflow:'hidden', padding:20,
    }}>
      {/* Animated background */}
      <div style={{position:'absolute',inset:0,backgroundImage:'linear-gradient(rgba(0,180,255,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,180,255,.025) 1px,transparent 1px)',backgroundSize:'48px 48px'}}/>
      <div style={{position:'absolute',top:'20%',left:'10%',width:400,height:400,borderRadius:'50%',background:'radial-gradient(circle,rgba(6,182,212,.06),transparent 70%)',pointerEvents:'none'}}/>
      <div style={{position:'absolute',bottom:'15%',right:'8%',width:500,height:500,borderRadius:'50%',background:'radial-gradient(circle,rgba(59,130,246,.05),transparent 70%)',pointerEvents:'none'}}/>

      {/* Scan line */}
      <div style={{position:'absolute',left:0,right:0,height:2,background:'linear-gradient(90deg,transparent,rgba(6,182,212,.3),transparent)',animation:'scan 5s linear infinite',pointerEvents:'none'}}/>

      <div style={{position:'relative',zIndex:1,display:'flex',gap:0,width:'100%',maxWidth:900,minHeight:540,borderRadius:16,overflow:'hidden',boxShadow:'0 0 80px rgba(0,0,0,.6),0 0 40px rgba(6,182,212,.05)',border:'1px solid rgba(0,180,255,.12)'}}>
        
        {/* LEFT PANEL */}
        <div style={{flex:1,background:'linear-gradient(160deg,#020d1e,#031525)',padding:'48px 44px',display:'flex',flexDirection:'column',justifyContent:'space-between',borderRight:'1px solid rgba(0,180,255,.1)',minWidth:0}}>
          {/* Logo */}
          <div>
            <div style={{display:'flex',alignItems:'center',gap:14,marginBottom:40}}>
              <div style={{width:52,height:52,borderRadius:14,background:'linear-gradient(135deg,#003d6e,#0066cc)',border:'1px solid rgba(0,180,255,.4)',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 0 20px rgba(0,100,255,.25)'}}>
                <Shield size={26} color="white"/>
              </div>
              <div>
                <div style={{fontSize:22,fontWeight:800,color:'#e2edf8',letterSpacing:-.5}}>LightIDS Pro</div>
                <div style={{fontSize:10,color:'#06b6d4',fontFamily:"'JetBrains Mono',monospace",letterSpacing:'.1em',textTransform:'uppercase'}}>v2.0 · Smart City IoT</div>
              </div>
            </div>

            <div style={{fontSize:26,fontWeight:800,color:'#e2edf8',lineHeight:1.3,marginBottom:12,letterSpacing:-.5}}>
              Intrusion Detection<br/><span style={{color:'#06b6d4'}}>Intelligence Platform</span>
            </div>
            <div style={{fontSize:13,color:'#3a5a78',lineHeight:1.7,marginBottom:36}}>
              Edge-fog-cloud IDS framework grounded in TON_IoT and STRIDE threat modelling. Upload real Kaggle datasets or activate live simulation to detect, classify and visualise cyber threats across smart city infrastructure.
            </div>

            {/* Feature pills */}
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
              {[
                ['🔐','STRIDE Threat Taxonomy','§2.3 — 6-category threat mapping'],
                ['🤖','5 ML Detection Models','RF · DT · IsoForest · Signature · Hybrid'],
                ['🔴','Live Threat Simulation','Real-time IoT attack generation'],
                ['📊','TON_IoT / UNSW-NB15','Kaggle dataset analysis'],
              ].map(([icon,title,sub])=>(
                <div key={title} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 14px',background:'rgba(6,182,212,.04)',border:'1px solid rgba(6,182,212,.1)',borderRadius:8}}>
                  <span style={{fontSize:18}}>{icon}</span>
                  <div>
                    <div style={{fontSize:12,fontWeight:600,color:'#a0c4e0'}}>{title}</div>
                    <div style={{fontSize:10,color:'#2d4a68',fontFamily:"'JetBrains Mono',monospace"}}>{sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom status */}
          <div style={{display:'flex',alignItems:'center',gap:8,marginTop:32}}>
            <Activity size={12} color="#22c55e"/>
            <span style={{fontSize:11,fontFamily:"'JetBrains Mono',monospace",color:'#22c55e'}}>System online · All sensors active</span>
          </div>
        </div>

        {/* RIGHT PANEL — Login form */}
        <div style={{width:380,background:'rgba(4,10,22,.97)',padding:'48px 40px',display:'flex',flexDirection:'column',justifyContent:'center',flexShrink:0}}>
          <div style={{marginBottom:32}}>
            <div style={{fontSize:20,fontWeight:700,color:'#e2edf8',marginBottom:4}}>Sign In</div>
            <div style={{fontSize:12,color:'#2d4a68'}}>Access your IDS dashboard</div>
          </div>

          <form onSubmit={handleLogin} style={{display:'flex',flexDirection:'column',gap:14}}>
            {/* Email */}
            <div>
              <label style={{fontSize:11,color:'#3a5a78',letterSpacing:'.08em',textTransform:'uppercase',display:'block',marginBottom:6}}>Email Address</label>
              <div style={{position:'relative'}}>
                <Mail size={14} style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'#2d4a68'}}/>
                <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@lightids.city"
                  style={{width:'100%',background:'rgba(0,20,40,.8)',border:'1px solid rgba(0,180,255,.14)',borderRadius:8,padding:'11px 12px 11px 36px',color:'#d0e8f8',fontSize:13,outline:'none',transition:'border-color .2s'}}
                  onFocus={e=>e.target.style.borderColor='rgba(6,182,212,.5)'}
                  onBlur={e=>e.target.style.borderColor='rgba(0,180,255,.14)'}/>
              </div>
            </div>

            {/* Password */}
            <div>
              <label style={{fontSize:11,color:'#3a5a78',letterSpacing:'.08em',textTransform:'uppercase',display:'block',marginBottom:6}}>Password</label>
              <div style={{position:'relative'}}>
                <Lock size={14} style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'#2d4a68'}}/>
                <input type={showPw?'text':'password'} value={password} onChange={e=>setPass(e.target.value)} placeholder="••••••••••"
                  style={{width:'100%',background:'rgba(0,20,40,.8)',border:'1px solid rgba(0,180,255,.14)',borderRadius:8,padding:'11px 36px',color:'#d0e8f8',fontSize:13,outline:'none',transition:'border-color .2s'}}
                  onFocus={e=>e.target.style.borderColor='rgba(6,182,212,.5)'}
                  onBlur={e=>e.target.style.borderColor='rgba(0,180,255,.14)'}/>
                <button type="button" onClick={()=>setShowPw(s=>!s)} style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',color:'#2d4a68',padding:2}}>
                  {showPw?<EyeOff size={14}/>:<Eye size={14}/>}
                </button>
              </div>
            </div>

            {/* Error */}
            {err && (
              <div style={{background:'rgba(239,68,68,.1)',border:'1px solid rgba(239,68,68,.3)',borderRadius:8,padding:'10px 12px',display:'flex',gap:8,alignItems:'center'}}>
                <AlertCircle size={14} color="#f87171"/>
                <span style={{fontSize:12,color:'#f87171'}}>{err}</span>
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading} style={{
              background:loading?'rgba(0,80,140,.4)':'linear-gradient(135deg,#0055cc,#0099dd)',
              border:'none',borderRadius:8,padding:'13px',
              color:'white',fontSize:14,fontWeight:700,
              cursor:loading?'not-allowed':'pointer',
              transition:'opacity .2s',opacity:loading?.7:1,
              display:'flex',alignItems:'center',justifyContent:'center',gap:8,
            }}>
              {loading?<><div style={{width:16,height:16,border:'2px solid rgba(255,255,255,.3)',borderTop:'2px solid white',borderRadius:'50%',animation:'spin .8s linear infinite'}}/>Authenticating…</>:'Sign In →'}
            </button>
          </form>

          {/* Divider */}
          <div style={{display:'flex',alignItems:'center',gap:10,margin:'20px 0'}}>
            <div style={{flex:1,height:1,background:'rgba(0,180,255,.08)'}}/>
            <span style={{fontSize:10,color:'#1a3050',letterSpacing:'.08em'}}>QUICK ACCESS</span>
            <div style={{flex:1,height:1,background:'rgba(0,180,255,.08)'}}/>
          </div>

          {/* Quick login buttons */}
          <div style={{display:'flex',flexDirection:'column',gap:8}}>
            {DEMO_USERS.map(u=>{
              const roleData = ROLES[u.role]
              return (
                <button key={u.id} onClick={()=>quickLogin(u)} style={{
                  display:'flex',alignItems:'center',gap:12,padding:'10px 14px',
                  background:'rgba(0,20,40,.6)',border:'1px solid rgba(0,180,255,.1)',
                  borderRadius:8,color:'#a0c4e0',fontSize:12,
                  transition:'all .15s',textAlign:'left',
                }}
                onMouseEnter={e=>{e.currentTarget.style.background='rgba(6,182,212,.08)';e.currentTarget.style.borderColor='rgba(6,182,212,.25)'}}
                onMouseLeave={e=>{e.currentTarget.style.background='rgba(0,20,40,.6)';e.currentTarget.style.borderColor='rgba(0,180,255,.1)'}}>
                  <span style={{fontSize:20}}>{u.avatar}</span>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:600,color:'#d0e8f8'}}>{u.name}</div>
                    <div style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:roleData.color}}>{roleData.label}</div>
                  </div>
                  <span style={{fontSize:10,color:'#1a3050',fontFamily:"'JetBrains Mono',monospace"}}>{u.password}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <style>{`@keyframes scan{0%{top:-2px}100%{top:101%}} @keyframes spin{to{transform:rotate(360deg)}} @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}} @keyframes countUp{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}`}</style>
    </div>
  )
}
