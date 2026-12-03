import { pageContent } from './content.ts'
import './topic-collection.css'

export function TopicCollection() {
  const copy = pageContent.collection
  return (
    <section className="topic-collection" id="temas" aria-labelledby="topics-title">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h2 id="topics-title">{copy.title}</h2>
      <div className="topic-grid">
        {copy.items.map((item) => <article className={`topic-card topic-${item.kind}`} key={item.kind}>
          <div className="topic-art" aria-hidden="true">
            <span className="art-number">{item.number} /</span>
            {item.kind === 'market' && <svg viewBox="0 0 180 118" fill="none">
              <path className="chart-guide" d="M20 31h140M20 59h140M20 87h140" />
              <g className="chart-candles"><path d="M34 54v42m23-66v53m23-66v49m23-20v42m23-52v41m23-65v42" /><path className="candle-fill" d="M29 64h10v21H29zm23-22h10v28H52zm23-14h10v25H75zm23 30h10v16H98zm23-10h10v19h-10zm23-22h10v18h-10z" /></g>
            </svg>}
            {item.kind === 'risk' && <svg viewBox="0 0 180 118" fill="none">
              <circle className="risk-ring" cx="90" cy="62" r="38" /><circle className="risk-ring inner" cx="90" cy="62" r="27" />
              <path className="risk-arc" d="M90 24a38 38 0 0 1 38 38" />
              <path className="risk-pointer" d="m90 62 23-23" /><circle className="risk-center" cx="90" cy="62" r="4" />
              <path className="chart-guide" d="M90 13v7m49 42h-7M90 111v-7M41 62h7" />
            </svg>}
            {item.kind === 'routine' && <svg viewBox="0 0 180 118" fill="none">
              <rect className="routine-page" x="51" y="19" width="80" height="88" rx="4" transform="rotate(8 51 19)" />
              <rect className="routine-front" x="46" y="14" width="80" height="88" rx="4" />
              <path className="routine-line" d="M61 34h27m-11 21h32M77 72h32M77 89h22" />
              <path className="routine-check" d="m60 53 3 3 6-7m-9 21 3 3 6-7" /><rect className="routine-line" x="60" y="84" width="8" height="8" rx="1" />
            </svg>}
            <span className="art-label">{item.label}</span>
          </div>
          <div className="topic-caption"><h3>{item.title}</h3><p>{item.description}</p></div>
        </article>)}
      </div>
    </section>
  )
}
