export default function MobileHome() {
  return (
    <div className="screen">
      <div className="glass">
        <h1>GOD COIN CREATE</h1>
        <p>스스로 있는 코인 — MVP 홈</p>
        <div className="card">
          <a className="btn" href="/create">코인 생성 (Create)</a>
          <a className="btn" href="/checkin">출석 +1</a>
          <a className="btn" href="/about">About</a>
        </div>
        <small>v0.1 • no-router</small>
      </div>
    </div>
  );
}
