import React, { useEffect, useState } from 'react'
import './PageLoader.css'

const LOGO_IMG =
  'https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/SriKshetra%20Residency%2003.webp'

const LOAD_TIME = 1500 // loading time = 1.5 sec
const EXIT_TIME = 1200 // smooth pearl + iris ending
const SPARKS = Array.from({ length: 8 })

const PageLoader = ({ onFinish }) => {
  const [progress, setProgress] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [visible, setVisible] = useState(true)

  // count 0 -> 100 in 1.5 sec
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const start = performance.now()
    let raf

    const tick = (now) => {
      const p = Math.min((now - start) / LOAD_TIME, 1)
      setProgress(Math.round(p * 100))
      if (p < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        setLeaving(true)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      document.body.style.overflow = ''
    }
  }, [])

  // after the pearl ending finishes, remove loader
  useEffect(() => {
    if (!leaving) return
    const t = setTimeout(() => {
      document.body.style.overflow = ''
      setVisible(false)
      if (onFinish) onFinish()
    }, EXIT_TIME)
    return () => clearTimeout(t)
  }, [leaving, onFinish])

  if (!visible) return null

  return (
    <div
      className={`PageLoader ${leaving ? 'PageLoader-leaving' : ''}`}
      role="status"
      aria-label="Loading"
    >
      <div className="PageLoader-bgGlow" />

      <div className="PageLoader-wrap">
        <div className="PageLoader-circle">
          <span className="PageLoader-halo" />

          {/* soft ripples on ending */}
          <span className="PageLoader-ripple" />
          <span className="PageLoader-ripple PageLoader-ripple-two" />

          <svg className="PageLoader-svg" viewBox="0 0 120 120">
            <defs>
              <linearGradient id="PageLoaderGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#d9a21f" />
                <stop offset="55%" stopColor="#f4a62a" />
                <stop offset="100%" stopColor="#1a8aa0" />
              </linearGradient>
            </defs>
            <circle className="PageLoader-track" cx="60" cy="60" r="54" />
            <circle className="PageLoader-progress" cx="60" cy="60" r="54" />
          </svg>

          <div className="PageLoader-orbit">
            <span className="PageLoader-pearl" />
          </div>

          {/* tiny pearls that burst out on ending */}
          <div className="PageLoader-sparks">
            {SPARKS.map((_, i) => (
              <span key={i} className="PageLoader-spark" style={{ '--i': i }} />
            ))}
          </div>

          <div className="PageLoader-inner">
            <img className="PageLoader-logo" src={LOGO_IMG} alt="SriKshetra Residency" />
            <span className="PageLoader-shine" />
          </div>
        </div>

        <p className="PageLoader-text">Stay Closer to the Divine</p>
        <div className="PageLoader-percent">{progress}%</div>
      </div>
    </div>
  )
}

export default PageLoader