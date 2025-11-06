import { useEffect, useState } from "react";
import "./starfield.css";

function fmt(sec){
  const h=String(Math.floor(sec/3600)).padStart(2,"0");
  const m=String(Math.floor((sec%3600)/60)).padStart(2,"0");
  const s=String(sec%60).toString().padStart(2,"0");
  return `${h}:${m}:${s}`;
}

export default function MobileHome(){
  const [total,setTotal]=useState(2426977);
  const [team]=useState(38);
  const [mult]=useState(3.38);
  const [left,setLeft]=useState(19*3600+32*60+28);

  useEffect(()=>{
    const t=setInterval(()=>{ setLeft(v=>v>0?v-1:0); setTotal(v=>v+3); },1000);
    return ()=>clearInterval(t);
  },[]);

  return (
    <div className="galaxy-bg star-gradient page">
      <div className="m-card">
        <div className="m-logo-wrap">
          <img className="m-logo" src="/logo.svg" alt="GOD LOGO" onError={(e)=>{e.currentTarget.style.display="none"}}/>
          <div className="m-title">GOD COIN</div>
        </div>

        <div className="m-stats">
          <div className="m-row"><div className="m-left"><div className="m-badge">🪙</div><div>총 보유량</div></div><div style={{fontWeight:900}}>{total.toLocaleString()} GOD</div></div>
          <div className="m-row"><div className="m-left"><div className="m-badge">👥</div><div>팀원 참여 중</div></div><div style={{fontWeight:800}}>{team}명</div></div>
          <div className="m-row"><div className="m-left"><div className="m-badge">⛏️</div><div>채굴 곱</div></div><div style={{fontWeight:800}}>x{mult.toFixed(2)}</div></div>
          <div className="m-row"><div className="m-left"><div className="m-badge">⏳</div><div>남은 시간</div></div><div style={{fontWeight:900}}>{fmt(left)}</div></div>
        </div>

        <div style={{height:8}}/>
        <div className="m-note">“나는 열매를 얻어먹기”</div>
      </div>
    </div>
  );
}