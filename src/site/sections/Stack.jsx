// The tools, on a wheel that turns as you scroll: the name in front is sharp, the rest tilt away and blur (scroll.js turns it).
const TOOLS = ['Node.js', 'Express', 'Flask', 'FastAPI', 'React', 'Next.js', 'Tailwind CSS', 'LangChain', 'LlamaIndex', 'OpenAI', 'Gemini', 'PostgreSQL', 'MongoDB', 'Redis', 'Pinecone', 'Socket.IO', 'Twilio', 'Docker', 'Git']

export default function Stack() {
  return (
    <section className="section ground-surface g2" id="stack" aria-label="Stack">
        <div className="drum" role="img" aria-label={'Tools: ' + TOOLS.join(', ')}>
          <div className="drum__stage">
            <p className="drum__note">The tools behind every project and figure on this page.</p>
            <ul className="drum__wheel" aria-hidden="true">{TOOLS.map((t, i) => <li key={t} style={{ '--i': i }}>{t}</li>)}</ul>
          </div>
        </div>
      </section>
  )
}
