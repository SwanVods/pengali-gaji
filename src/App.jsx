import { useState, useCallback, useMemo } from 'react'

const UNITS = [
  { label: 'Rupiah', value: 1 },
  { label: 'Juta', value: 1_000_000 },
  { label: 'Miliar', value: 1_000_000_000 },
  { label: 'Triliun', value: 1_000_000_000_000 },
]

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID').format(num)
}

function formatCompact(num) {
  if (num >= 1_000_000_000_000) {
    return `${(num / 1_000_000_000_000).toFixed(1)} Triliun`
  }
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(1)} Miliar`
  }
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)} Juta`
  }
  return formatRupiah(num)
}

function App() {
  const [targetRaw, setTargetRaw] = useState('1.2')
  const [unitIndex, setUnitIndex] = useState(3) // default: Triliun
  const [salary, setSalary] = useState('')

  const handleSalaryChange = useCallback((e) => {
    const raw = e.target.value.replace(/\D/g, '')
    setSalary(raw)
  }, [])

  const handleTargetChange = useCallback((e) => {
    // Allow digits and at most one decimal point
    const val = e.target.value
    const cleaned = val.replace(/[^0-9.]/g, '').replace(/(\..*?)\..*/g, '$1')
    setTargetRaw(cleaned)
  }, [])

  const handleUnitChange = useCallback((e) => {
    setUnitIndex(Number(e.target.value))
  }, [])

  const targetNum = useMemo(() => {
    const base = parseFloat(targetRaw) || 0
    return Math.round(base * UNITS[unitIndex].value)
  }, [targetRaw, unitIndex])

  const salaryNum = parseInt(salary, 10) || 0
  const times = salaryNum > 0 && targetNum > 0 ? Math.ceil(targetNum / salaryNum) : 0
  const surplus = salaryNum > 0 && targetNum > 0 ? (times * salaryNum) - targetNum : 0

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <div className="logo-icon">Rp</div>
          <div className="logo-text">
            Pengali<span>Gaji</span>
          </div>
        </div>
      </header>

      <main className="main">
        <div className="hero-badge">
          <span className="dot"></span>
          Kalkulator Gaji
        </div>

        <h1 className="title">
          <span className="highlight">Nominal Targetmu</span>
          <br />Setara Berapa Kali Gaji?
        </h1>

        <p className="subtitle">
          Masukkan nominal target dan gaji bulananmu, lalu lihat berapa kali lipat gajimu untuk mencapainya.
        </p>


        <div className="card">
          {/* Salary Input */}
          <div className="input-group">
            <label className="input-label" htmlFor="salary-input">
              Gaji Bulanan
            </label>
            <div className="input-wrapper">
              <span className="input-prefix">Rp</span>
              <input
                id="salary-input"
                className="salary-input"
                type="text"
                inputMode="numeric"
                placeholder="Contoh: 5.000.000"
                value={salary ? formatRupiah(parseInt(salary, 10)) : ''}
                onChange={handleSalaryChange}
                autoComplete="off"
              />
            </div>
          </div>

          {/* Target Input Section */}
          <div className="input-group">
            <label className="input-label" htmlFor="target-input">
              Target Nominal
            </label>
            <div className="target-input-row">
              <div className="input-wrapper target-number-wrapper">
                <input
                  id="target-input"
                  className="salary-input target-input-compact"
                  type="text"
                  inputMode="decimal"
                  placeholder="1.2"
                  value={targetRaw}
                  onChange={handleTargetChange}
                  autoComplete="off"
                />
              </div>
              <select
                id="unit-select"
                className="unit-select"
                value={unitIndex}
                onChange={handleUnitChange}
              >
                {UNITS.map((u, i) => (
                  <option key={u.label} value={i}>{u.label}</option>
                ))}
              </select>
            </div>
            {targetNum > 0 && (
              <div className="target-preview">
                = Rp {formatRupiah(targetNum)}
              </div>
            )}
          </div>

          <div className="section-divider" />

          {/* Result */}
          <div className="result-section">
            {salaryNum > 0 && targetNum > 0 ? (() => {
              const years = Math.floor(times / 12)
              const remainingMonths = times % 12
              return (
                <div className="result-box" key={`${times}-${targetNum}`}>
                  <div className="result-label">Setara dengan</div>
                  <div className="result-value">
                    {formatRupiah(times)}×
                  </div>
                  <div className="result-suffix">gaji bulananmu</div>

                  <div className="result-detail">
                    Target <strong>Rp {formatCompact(targetNum)}</strong> ÷ Gaji <strong>Rp {formatCompact(salaryNum)}</strong> / bulan
                    {surplus > 0 && (
                      <> — sisa beli cilok <strong>Rp {formatCompact(surplus)}</strong></>
                    )}
                  </div>

                  <div className="result-awareness">
                    <p>
                      Artinya kamu harus <strong>menabung selama {formatRupiah(times)} bulan</strong>
                      {years >= 1 && (
                        <> atau sekitar <strong>{formatRupiah(years)} tahun {remainingMonths > 0 ? `${remainingMonths} bulan` : ''}</strong></>
                      )}
                      {' '}tanpa makan, tanpa ngekos, tanpa ngapa-ngapain — murni nabung 100% gaji.
                    </p>
                    <p className="awareness-highlight">
                      Nyatanya gaji kamu juga buat kebutuhan sehari-hari.
                      Jadi waktu nyatanya bisa <strong>{years >= 1 ? `${formatRupiah(years * 2)}+ tahun` : `${formatRupiah(times * 2)}+ bulan`}</strong> atau bahkan lebih.
                    </p>
                    <p className="awareness-closing">
                      Nominal segitu memang bukan angka sembarangan. <em>Coba pikirin lagi — seberapa besar sih nilainya?</em>
                    </p>
                  </div>
                </div>
              )
            })() : (
              <div className="empty-state">
                <div className="empty-icon">💰</div>
                <div className="empty-text">
                  Masukkan target & gaji untuk melihat hasil
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="footer">
        © 2026 Feirashi — Kalkulator nominal ke gaji bulanan
      </footer>
    </div>
  )
}

export default App
