import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import "./starfield.css";

const RATE_PER_DAY = 3;
const MS_PER_DAY   = 24 * 60 * 60 * 1000;
const RATE_PER_MS  = RATE_PER_DAY / MS_PER_DAY;
const MULT_PER_FRIEND = 1.2;
const REF_RE = /^GOD-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

function makeCode(){
  const seg = () => Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,4).padEnd(4,"0");
  return `GOD-${seg()}-${seg()}`;
}

export default function App(){
  const [myCode] = useState(()=>{
    const saved = localStorage.getItem("myCode");
    if (saved) return saved;
    const c = makeCode(); localStorage.setItem("myCode", c); return c;
  });

  const [holdings, setHoldings] = useState(0);
  const realValRef = useRef(0);
  const lastTsRef  = useRef(Date.now());
  const [mining, setMining] = useState(false);

  const [savedRefs, setSavedRefs] = useState(()=> {
    try { return JSON.parse(localStorage.getItem("savedRefs") || "[]"); }
    catch { return []; }
  });

  const participants = savedRefs.length;
  const power = useMemo(()=> Math.pow(MULT_PER_FRIEND, participants), [participants]);

  const [showCodes, setShowCodes] = useState(false);

  const [endAt, setEndAt] = useState(null);
  const [left, setLeft]   = useState(MS_PER_DAY);

  useEffect(()=>{
    if (!mining || !endAt) return;
    const id = setInterval(()=> setLeft(Math.max(0, endAt - Date.now())), 1000);
    return ()=>clearInterval(id);
  },[mining, endAt]);

  const hh = String(Math.floor(left/36e5)).padStart(2,"0");
  const mm = String(Math.floor((left%36e5)/6e4)).padStart(2,"0");
  const ss = String(Math.floor((left%6e4)/1000)).padStart(2,"0");

  const [progress, setProgress] = useState(0);
  useEffect(()=>{
    if (!mining || !endAt) { setProgress(0); return; }
    const id = setInterval(()=>{
      const remain = Math.max(0, endAt - Date.now());
      const el = Math.min(MS_PER_DAY, Math.max(0, MS_PER_DAY - remain));
      setProgress(el / MS_PER_DAY);
    }, 1000);
    return ()=>clearInterval(id);
  }, [mining, endAt]);

  useEffect(()=>{
    if(!mining) return;
    lastTsRef.current = Date.now();
    const id = setInterval(()=>{
      const now = Date.now();
      const dt  = now - lastTsRef.current;
      lastTsRef.current = now;
      realValRef.current += dt * RATE_PER_MS * power;
      setHoldings(+realValRef.current.toFixed(8));
    }, 1000);
    return ()=>clearInterval(id);
  }, [mining, power]);

  const startMining = useCallback(()=>{
    setMining(true);
    setEndAt(Date.now() + MS_PER_DAY);
  }, []);

  const [refCode, setRefCode] = useState("");
  useEffect(()=>{ localStorage.setItem("savedRefs", JSON.stringify(savedRefs)); }, [savedRefs]);

  const addRef = useCallback(()=>{
    const v = refCode.trim().toUpperCase();
    if (!v) return;
    if (!REF_RE.test(v)) { alert("코드 형식이 올바르지 않습니다. 예: GOD-0BF9-07A2"); return; }
    if (v === myCode)    { alert("내 코드와 동일한 코드는 등록할 수 없습니다."); return; }
    if (savedRefs.includes(v)) { alert("이미 추가된 코드입니다."); return; }
    const updated = [...savedRefs, v];
    setSavedRefs(updated);
    setRefCode("");
    setShowCodes(true);
  }, [refCode, savedRefs, myCode]);

  const R  = 80, CX = 80, CY = 80;
  const CIRC = 2 * Math.PI * (R - 2);
  const angleDeg = progress * 360;

  return (
    <div className="galaxy-bg star-gradient page">
      <div className="card">
        {/* 로고 */}
        <div className="logo-wrap logo-orbit">
          <div className="logo-stack">
            <img className="logo" src={`${import.meta.env.BASE_URL}logo.png`} alt="GOD LOGO"
              onError={(e)=>{e.currentTarget.style.display='none';}} />
            <div className="god-title">GOD COIN</div>
          </div>
          <div className="logo-ring" aria-hidden="true"></div>
          <svg className="orbit-svg" width="160" height="160" viewBox="0 0 160 160">
            <circle cx={CX} cy={CY} r={R-2} className="orbit-remaining"
              strokeDasharray={CIRC} strokeDashoffset={0}
              transform={`rotate(-90 ${CX} ${CY})`} />
            {progress > 0 && (
              <circle cx={CX} cy={CY} r={R-2} className="orbit-elapsed"
                strokeDasharray={CIRC} strokeDashoffset={CIRC * (1 - progress)}
                transform={`rotate(-90 ${CX} ${CY})`} />
            )}
          </svg>
          <div className="logo-hand"
            style={{ transform: `translate(-50%, calc(-50% + 4px)) rotate(${angleDeg}deg)` }}>
            <span className="hand-dot dot-gold"></span>
          </div>
        </div>

        {/* 숫자 */}
        <div style={{marginTop:10}}>
          <div style={{fontSize:14, opacity:.9, marginBottom:4}}>코인 갯수</div>
          <div className="kv">{holdings.toFixed(8)}<span className="unit"> GOD</span></div>
        </div>

        <CodeCopy myCode={myCode} />

        <hr/>

        {/* 통계 */}
        <div className="stats">
          <div className="stat"><div className="label">내 보유량</div><div className="val">{holdings.toFixed(8)}<span className="unit"> GOD</span></div></div>
          <div className="stat"><div className="label">참여자 수</div><div className="val">{participants}</div></div>
          <div className="stat"><div className="label">채굴 배수</div><div className="val">×{power.toFixed(2)}</div></div>
          <div className="stat"><div className="label">남은 시간</div><div className="val">{hh}:{mm}:{ss}</div></div>
        </div>

        <div style={{marginTop:10}}>
          <button className="btn btn-primary" style={{width:"100%"}} onClick={startMining} disabled={mining}>
            {mining ? "채굴 중..." : "채굴 시작"}
          </button>
        </div>

        <hr/>

        {/* 코드 입력/보기 */}
        <div>
          <div style={{fontWeight:700, marginBottom:6}}>소개친구 코드 넣기</div>
          <input
            placeholder="예: GOD-0BF9-07A2"
            value={refCode}
            onChange={e=>setRefCode(e.target.value)}
            style={{width:"100%", padding:"6px"}}
          />
          <div style={{display:"flex", gap:8, marginTop:8}}>
            <button className="btn btn-secondary" style={{flex:1}} onClick={addRef}>
              코드 저장 (친구 추가)
            </button>
            <button className="btn btn-ghost" style={{flex:1}} onClick={()=>setShowCodes(true)}>
              저장된 코드 보기
            </button>
          </div>
        </div>
      </div>

      {/* ✅ 팝업 모달 */}
      {showCodes && (
        <div
          style={{
            position:"fixed", inset:0, background:"rgba(0,0,0,.6)",
            display:"flex", alignItems:"center", justifyContent:"center", zIndex:9999
          }}
          onClick={()=>setShowCodes(false)}
        >
          <div
            onClick={(e)=>e.stopPropagation()}
            style={{
              background:"#10132B", padding:"18px", borderRadius:"14px",
              width:"min(92vw,420px)", color:"#fff", border:"1px solid rgba(255,255,255,.2)"
            }}
          >
            <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8}}>
              <div style={{fontWeight:900}}>저장된 코드 목록</div>
              <button className="btn btn-ghost" onClick={()=>setShowCodes(false)}>닫기</button>
            </div>
            {savedRefs.length === 0 ? (
              <div>저장된 코드가 없습니다.</div>
            ) : (
              <ul style={{listStyle:"none", padding:0, margin:0, display:"grid", gap:8}}>
                {savedRefs.map((code,i)=>(
                  <li key={code+"_"+i}
                      style={{
                        border:"1px solid rgba(255,255,255,.15)",
                        borderRadius:"8px", padding:"8px",
                        background:"rgba(255,255,255,.05)", fontFamily:"monospace"
                      }}>
                    {code}
                  </li>
                ))}
              </ul>
            )}
            <div style={{textAlign:"right", marginTop:10}}>
              <button className="btn btn-primary" onClick={()=>setShowCodes(false)}>확인</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CodeCopy({ myCode }){
  const [copied, setCopied] = useState(false);
  const copyMyCode = useCallback(async ()=>{
    try{
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(myCode);
      else {
        const ta = document.createElement("textarea");
        ta.value = myCode; document.body.appendChild(ta);
        ta.select(); document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true); setTimeout(()=>setCopied(false), 1500);
    }catch(e){ alert("복사 실패: " + (e?.message || e)); }
  }, [myCode]);

  return (
    <div className="codebox" style={{marginTop:10}}>
      <div className="code-left">
        <div className="code-title">내 코드</div>
        <div className="code-value">{myCode}</div>
      </div>
      <div style={{display:"flex", gap:8}}>
        <button className="btn btn-ghost" onClick={copyMyCode}>{copied ? "복사됨!" : "복사"}</button>
      </div>
    </div>
  );
}