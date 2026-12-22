import { useState } from 'react'
import { uid, today, hashPassword, CITIES, normPlate } from './store'

const go = (path) => { window.location.hash = path }

function LangSwitch({ lang, setLang }) {
  return (
    <div className="lang">
      <button className={lang === 'ka' ? 'on' : ''} onClick={() => setLang('ka')}>ქარ</button>
      <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
    </div>
  )
}

export function PublicShell({ t, lang, setLang, children }) {
  return (
    <div className="app public">
      <header className="topbar">
        <a className="brand" href="#/">
          <span className="logo">G</span>
          <span><strong>GarageLog</strong><small>{t.tagline}</small></span>
        </a>
        <div className="grow" />
        <a className="topbar-link" href="#/login">{t.login}</a>
        <a className="btn small" href="#/register">{t.registerShop}</a>
        <LangSwitch lang={lang} setLang={setLang} />
      </header>
      {children}
    </div>
  )
}

export function Landing({ db, t }) {
  const cars = new Set(db.jobs.map((j) => j.vin || normPlate(j.plate))).size
  const features = [
    ['📷', t.f1Title, t.f1Text],
    ['🔎', t.f2Title, t.f2Text],
    ['🔧', t.f3Title, t.f3Text],
    ['₾', t.f4Title, t.f4Text],
  ]
  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-text">
            <h1>{t.heroTitle}</h1>
            <p>{t.heroText}</p>
            <div className="hero-actions">
              <a className="btn big" href="#/register">{t.registerShop}</a>
              <a className="btn big ghost-dark" href="#/login">{t.login}</a>
            </div>
            <div className="hero-stats">
              <span><strong>{db.shops.length}</strong> {t.shopsOnPlatform}</span>
              <span><strong>{cars}</strong> {t.carsRecorded}</span>
              <span><strong>{db.jobs.length}</strong> {t.repairsRecorded}</span>
            </div>
          </div>
          <HeroCard t={t} />
        </div>
      </section>
      <section className="features">
        {features.map(([icon, title, text]) => (
          <div key={title} className="feature">
            <span className="feature-icon">{icon}</span>
            <strong>{title}</strong>
            <p>{text}</p>
          </div>
        ))}
      </section>
    </>
  )
}

// A small mock of a car's history, drawn as the hero picture.
function HeroCard({ t }) {
  const rows = [
    ['2026-12-18', 'Didube Auto Service · Tbilisi', t.checklist.mirror, 'Oil pan gasket, wheel bearing'],
    ['2026-08-23', 'Didube Auto Service · Tbilisi', t.checklist.electrical, 'AC gas refill, cabin filter'],
    ['2026-02-14', 'Batumi Auto Care · Batumi', t.checklist.lights, 'Front bumper paint, headlight'],
  ]
  return (
    <div className="hero-card" aria-hidden="true">
      <div className="hero-card-head">
        <span className="plate big">AA-001-GE</span>
        <div>
          <strong>Mercedes-Benz E 350</strong>
          <div className="mono small">VIN WDDHF8JB5EA912345</div>
        </div>
      </div>
      <ol className="timeline">
        {rows.map(([d, shop, issue, work]) => (
          <li key={d}>
            <div className="small muted">{d} · {shop}</div>
            <span className="badge issue">⚠ {issue}</span>
            <div className="small">→ {work}</div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Login({ db, t, onLogin }) {
  const [mode, setMode] = useState('manager')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [shopId, setShopId] = useState(db.shops[0]?.id || '')
  const [mechId, setMechId] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const shopMechs = db.mechanics.filter((m) => m.shopId === shopId)

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (mode === 'manager') {
      const shop = db.shops.find((s) => s.email.toLowerCase() === email.trim().toLowerCase())
      if (!shop || shop.password !== hashPassword(password)) { setError(t.wrongLogin); return }
      onLogin({ shopId: shop.id, role: 'manager' })
    } else {
      const m = shopMechs.find((x) => x.id === mechId)
      if (!m || m.pin !== pin) { setError(t.wrongPin); return }
      onLogin({ shopId, role: 'mechanic', mechanicId: m.id })
    }
  }

  return (
    <div className="auth">
      <form className="card auth-card" onSubmit={submit}>
        <h2>{t.login}</h2>
        <div className="tabs">
          <button type="button" className={mode === 'manager' ? 'on' : ''} onClick={() => setMode('manager')}>👔 {t.managerRole}</button>
          <button type="button" className={mode === 'mechanic' ? 'on' : ''} onClick={() => setMode('mechanic')}>🔧 {t.mechanicRole}</button>
        </div>
        {mode === 'manager' ? (
          <>
            <label className="field"><span>{t.email}</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
            </label>
            <label className="field"><span>{t.password}</span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </label>
          </>
        ) : (
          <>
            <label className="field"><span>{t.chooseShop}</span>
              <select value={shopId} onChange={(e) => { setShopId(e.target.value); setMechId('') }}>
                {db.shops.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.city}</option>)}
              </select>
            </label>
            <label className="field"><span>{t.chooseMechanic}</span>
              <select value={mechId} onChange={(e) => setMechId(e.target.value)}>
                <option value="">—</option>
                {shopMechs.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
            <label className="field"><span>{t.pin}</span>
              <input type="password" inputMode="numeric" maxLength={4} value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} className="pin-input" />
            </label>
          </>
        )}
        {error && <p className="error">{error}</p>}
        <button className="btn full">{t.login}</button>
        <p className="muted small center">{t.noAccount} <a className="link" href="#/register">{t.registerShop}</a></p>
      </form>

      <div className="card demo-box">
        <strong>{t.demoLogins}</strong>
        <p className="small">👔 {t.managerRole}: <span className="mono">didube@garagelog.ge</span> / <span className="mono">demo123</span></p>
        <p className="small">🔧 {t.mechanicRole}: Didube Auto Service → Giorgi Beridze → PIN <span className="mono">1111</span></p>
        <p className="small muted">Batumi: batumi@garagelog.ge · Kutaisi: kutaisi@garagelog.ge (demo123)</p>
      </div>
    </div>
  )
}

export function Register({ db, t, onRegister }) {
  const [f, setF] = useState({ name: '', city: 'Tbilisi', address: '', phone: '', managerName: '', email: '', password: '' })
  const [error, setError] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    if (!f.name.trim() || !f.managerName.trim() || !f.email.trim() || !f.password) { setError(t.fillRequired); return }
    if (f.password.length < 6) { setError(t.passwordShort); return }
    if (db.shops.some((s) => s.email.toLowerCase() === f.email.trim().toLowerCase())) { setError(t.emailTaken); return }
    const shop = {
      id: uid(), name: f.name.trim(), city: f.city, address: f.address.trim(), phone: f.phone.trim(),
      managerName: f.managerName.trim(), email: f.email.trim().toLowerCase(),
      password: hashPassword(f.password), createdAt: today(),
    }
    onRegister(shop)
  }

  return (
    <div className="auth">
      <form className="card auth-card wide" onSubmit={submit}>
        <h2>{t.registerShop}</h2>
        <div className="row">
          <label className="field"><span>{t.shopName} *</span><input value={f.name} onChange={set('name')} placeholder="Auto Service" /></label>
          <label className="field"><span>{t.city}</span>
            <select value={f.city} onChange={set('city')}>{CITIES.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
        </div>
        <div className="row">
          <label className="field"><span>{t.address}</span><input value={f.address} onChange={set('address')} /></label>
          <label className="field"><span>{t.shopPhone}</span><input value={f.phone} onChange={set('phone')} inputMode="tel" /></label>
        </div>
        <label className="field"><span>{t.managerName} *</span><input value={f.managerName} onChange={set('managerName')} /></label>
        <div className="row">
          <label className="field"><span>{t.email} *</span><input type="email" value={f.email} onChange={set('email')} autoComplete="username" /></label>
          <label className="field"><span>{t.password} *</span><input type="password" value={f.password} onChange={set('password')} autoComplete="new-password" /></label>
        </div>
        <p className="muted small">{t.mechanicsWithPin}</p>
        {error && <p className="error">{error}</p>}
        <button className="btn full">{t.createAccount}</button>
        <p className="muted small center">{t.haveAccount} <a className="link" href="#/login">{t.login}</a></p>
      </form>
    </div>
  )
}

export { go }
