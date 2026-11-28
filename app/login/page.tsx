'use client';

import { useState } from 'react';

type Role = 'teacher' | 'student';

export default function Login() {
  const [role, setRole] = useState<Role>('student');
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [showSignup, setShowSignup] = useState(false);
  const [signupCode, setSignupCode] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupMessage, setSignupMessage] = useState('');
  const [signupBusy, setSignupBusy] = useState(false);
  const [signupDone, setSignupDone] = useState(false);

  async function submitLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, password, expectedRole: role }),
      });
      const d = await r.json();
      if (!r.ok) {
        setError(d.error || '로그인할 수 없습니다.');
        setBusy(false);
        return;
      }
      location.href = d.role === 'teacher' ? '/teacher' : '/student';
    } catch {
      setError('로그인 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.');
      setBusy(false);
    }
  }

  async function submitSignup(e: React.FormEvent) {
    e.preventDefault();
    setSignupBusy(true);
    setSignupMessage('');
    try {
      const r = await fetch('/api/setup/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          signupCode,
          email: signupEmail,
          name: signupName,
          password: signupPassword,
        }),
      });
      const d = await r.json();
      if (!r.ok) {
        setSignupMessage(d.error || '회원가입을 완료하지 못했습니다.');
      } else {
        setSignupDone(true);
        setSignupMessage('교사 계정이 만들어졌어요. 이제 교사 로그인에서 이메일과 비밀번호를 입력해 주세요.');
        setId(signupEmail);
        setPassword('');
      }
    } catch {
      setSignupMessage('회원가입 중 문제가 발생했습니다. 네트워크와 배포 환경을 확인해 주세요.');
    } finally {
      setSignupBusy(false);
    }
  }

  return (
    <main className="shell" style={{ maxWidth: 560 }}>
      <header className="top">
        <div className="mascot">🐻</div>
        <div>
          <h1>마음날씨 숲마을</h1>
          <div className="muted">반가워요! 오늘의 마음을 만나러 가요.</div>
        </div>
      </header>

      <section className="panel">
        <h2>누구로 시작할까요?</h2>
        <div className="row" style={{ gap: 8, borderBottom: 0, padding: 0 }}>
          <button type="button" className={'btn ' + (role === 'student' ? '' : 'secondary')}
            onClick={() => { setRole('student'); setError(''); }}>
            🌱 학생 로그인
          </button>
          <button type="button" className={'btn ' + (role === 'teacher' ? '' : 'secondary')}
            onClick={() => { setRole('teacher'); setError(''); }}>
            🍀 교사 로그인
          </button>
        </div>

        <form onSubmit={submitLogin}>
          <h3 style={{ marginTop: 24 }}>{role === 'teacher' ? '선생님 로그인' : '학생 로그인'}</h3>
          <label className="field">
            <span>{role === 'teacher' ? '교사 이메일' : '학생 아이디'}</span>
            <input value={id} onChange={e => setId(e.target.value)} required autoComplete="username"
              placeholder={role === 'teacher' ? '가입한 이메일을 입력해 주세요' : '선생님이 알려주신 아이디를 입력해 주세요'} />
          </label>
          <label className="field">
            <span>비밀번호</span>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              required autoComplete="current-password" placeholder="비밀번호를 입력해 주세요" />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn" disabled={busy} style={{ width: '100%' }}>
            {busy ? '로그인 중…' : role === 'teacher' ? '교사 로그인하기' : '학생 로그인하기'}
          </button>
        </form>

        {role === 'student' ? (
          <p className="muted" style={{ marginTop: 18, marginBottom: 0 }}>
            학생 계정은 담당 선생님이 만들어 드려요. 아이디와 초기 비밀번호를 확인해 주세요.
          </p>
        ) : (
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--line)' }}>
            <h3 style={{ margin: '0 0 8px' }}>처음 이용하는 선생님인가요?</h3>
            <p className="muted" style={{ marginTop: 0 }}>
              교사 가입 코드 0227로 인증한 뒤 계정을 만들 수 있어요.
            </p>
            {!showSignup ? (
              <button type="button" className="btn secondary" style={{ width: '100%' }}
                onClick={() => { setShowSignup(true); setSignupMessage(''); }}>
                교사 회원가입 · 가입 코드 입력
              </button>
            ) : (
              <form onSubmit={submitSignup} style={{ marginTop: 14 }}>
                <label className="field">
                  <span>교사 가입 코드</span>
                  <input value={signupCode} onChange={e => setSignupCode(e.target.value)}
                    required inputMode="numeric" autoComplete="off" placeholder="가입 코드 4자리를 입력해 주세요" />
                </label>
                <label className="field">
                  <span>이메일</span>
                  <input type="email" value={signupEmail} onChange={e => setSignupEmail(e.target.value)}
                    required autoComplete="email" placeholder="teacher@example.com" />
                </label>
                <label className="field">
                  <span>선생님 이름</span>
                  <input value={signupName} onChange={e => setSignupName(e.target.value)}
                    required placeholder="이름을 입력해 주세요" />
                </label>
                <label className="field">
                  <span>비밀번호 (10자 이상)</span>
                  <input type="password" value={signupPassword} onChange={e => setSignupPassword(e.target.value)}
                    required minLength={10} autoComplete="new-password" placeholder="10자 이상 입력해 주세요" />
                </label>
                {signupMessage && <p className={signupDone ? 'success' : 'error'} role="status">{signupMessage}</p>}
                {!signupDone && <button className="btn" disabled={signupBusy} style={{ width: '100%' }}>
                  {signupBusy ? '계정 만드는 중…' : '가입 코드 확인하고 교사 계정 만들기'}
                </button>}
                <button type="button" className="btn secondary" style={{ width: '100%', marginTop: 9 }}
                  onClick={() => { setShowSignup(false); setSignupMessage(''); }}>
                  회원가입 닫기
                </button>
              </form>
            )}
          </div>
        )}
      </section>
      <p className="muted" style={{ textAlign: 'center' }}>
        마음날씨 숲마을 · 오늘의 마음을 소중히 기록해요.
      </p>
    </main>
  );
}
