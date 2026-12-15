export default function Hero() {
  return (
    <section className="hero hero--split" id="hero" data-enter aria-labelledby="hero-h">
        <svg className="blueprint" viewBox="0 0 640 520" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
          <path pathLength="1" d="M20 470H620M20 478H620" />
          <path pathLength="1" d="M90 470V210H550V470M70 210H570M110 210V170H530V210M210 170V120H430V170M270 120L320 60L370 120" />
          <path pathLength="1" d="M130 470V270a30 30 0 0 1 60 0V470M250 470V270a30 30 0 0 1 60 0V470M330 470V270a30 30 0 0 1 60 0V470M450 470V270a30 30 0 0 1 60 0V470" />
          <path pathLength="1" d="M130 230H190M250 230H310M330 230H390M450 230H510M130 270H190M250 270H310M330 270H390M450 270H510" />
          <path pathLength="1" d="M320 60V20M20 470V120M12 120H28M12 470H28M90 500H550M90 494V506M550 494V506M320 20m-90 0a90 90 0 0 1 180 0" className="blueprint__dim" />
        </svg>
        <div className="wrap"><div className="hero-text grid hero__grid">
          <div className="hero__text span-6 glass">

            <h1 id="hero-h" className="hero__h1">Software engineer<br />Builds <span className="mono">AI agents</span><span className="l3"><br />Ships <span className="mono">to production</span></span></h1>
            <p className="hero__lead">I build backends, retrieval pipelines and the React on top: a Telegram and WhatsApp assistant at ValuraAI, and QuickLearnAI, a learning platform with 300+ live users.</p>
            <div className="btn-row"><a className="btn btn--primary" href="mailto:bgprajapati575@gmail.com">Email Bhavya</a><a className="btn btn--secondary btn--drop" data-resume href="https://flowcv.com/resume/8dqwp06k81l8" target="_blank" rel="noopener noreferrer">Read the resume</a></div>
            <p className="band"><span className="band__now">Now · </span>ValuraAI · AI engineering intern</p>
          </div>
        </div></div>
      </section>
  )
}
