import { useEffect, useRef } from 'react'
import blackhole from '../blackhole.js'

export default function Hero() {
  const hole = useRef(null)
  useEffect(() => blackhole(hole.current), [])
  return (
    <section className="hero hero--split" id="hero" data-enter aria-labelledby="hero-h">
        <div className="hero__fall">
        <div className="wrap"><div className="hero-text grid hero__grid">
          <div className="hero__text span-6 glass">

            <h1 id="hero-h" className="hero__h1">Software engineer<br />Builds <span className="mono">AI agents</span><span className="l3"><br />Ships <span className="mono">to production</span></span></h1>
            <p className="hero__lead">I build backends, retrieval pipelines and the React on top: a Telegram and WhatsApp assistant at ValuraAI, and QuickLearnAI, a learning platform with 300+ live users.</p>
            <div className="btn-row"><a className="btn btn--primary" href="mailto:bgprajapati575@gmail.com">Email Bhavya</a><a className="btn btn--secondary btn--drop" data-resume href="https://flowcv.com/resume/8dqwp06k81l8" target="_blank" rel="noopener noreferrer">Read the resume</a></div>
            <p className="band"><span className="band__now">Now · </span>ValuraAI · AI engineering intern</p>
          </div>
        </div></div>
        <canvas className="hole" ref={hole} role="img" aria-label="A black hole, its bright disk of gas bent over and under the shadow by gravity" />
        </div>
      </section>
  )
}
