// /qlai-code: how QuickLearnAI runs and marks student code.
export default function QlaiCode() {
  return (
    <section className="section subpage" id="code" aria-labelledby="code-h">
      <div className="wrap">
        <div className="section-head">
          <h1 id="code-h">Coding evaluation architecture</h1>
          <p>How QuickLearnAI runs, scores and reviews student code.</p>
        </div>
        <div className="grid grid--top">
          <div className="span-6">
            <ul className="rows glass">
              <li><span className="rows__name">Sandboxed runs</span><p>Student code runs in a self-hosted CodeBox sandbox, with time and memory limits on every run.</p></li>
              <li><span className="rows__name">Weighted tests</span><p>Each question has sample and hidden test cases with weights. Hidden details are redacted from stored results.</p></li>
              <li><span className="rows__name">Reports without scores</span><p>An LLM writes feedback on the code, but the score always comes from the tests.</p></li>
              <li><span className="rows__name">Teacher in the loop</span><p>Auto-evaluation creates drafts. Students see a result only after the teacher confirms it.</p></li>
            </ul>
          </div>
          <div className="span-6 start-7 arch glass" role="img" aria-label="Architecture of the coding evaluation. The student's code editor in the React client calls the Express assignment API, which checks enrolment and the deadline and sends the code to the CodeBox sandbox. The sandbox runs sample and hidden tests, and scoring turns the weighted results into a score on the server. A Flask service uses OpenAI to write feedback without a score. The result is saved as a draft evaluation, a teacher reviews and confirms it, and only then does the student see the result. A submission moves from in progress to submitted, evaluating, graded and released.">
            <p className="arch__title"><span>Coding evaluation · QuickLearnAI</span><span>Express · Flask · CodeBox</span></p>
            <div className="arch__grid">
              <div className="node r d" style={{ 'gridArea': '1 / 1' }}><span className="n">01</span><b>Code editor</b><span className="s">Monaco: run, save, submit</span></div>
              <div className="node r d" style={{ 'gridArea': '1 / 2' }}><span className="n">02</span><b>Assignment API</b><span className="s">Enrolment and deadline checks</span></div>
              <div className="node d box" style={{ 'gridArea': '1 / 3' }}><span className="n">03</span><b>CodeBox sandbox</b><span className="s">Sample and hidden tests</span></div>
              <div className="node l" style={{ 'gridArea': '2 / 3' }}><span className="n">04</span><b>Scoring</b><span className="s">Weighted, per question</span></div>
              <div className="node l" style={{ 'gridArea': '2 / 2' }}><span className="n">05</span><b>Report</b><span className="s">LLM feedback, no score</span></div>
              <div className="node d" style={{ 'gridArea': '2 / 1' }}><span className="n">06</span><b>Draft</b><span className="s">Saved for review</span></div>
              <div className="node r" style={{ 'gridArea': '3 / 1' }}><span className="n">07</span><b>Teacher</b><span className="s">Reviews and confirms</span></div>
              <div className="node ok" style={{ 'gridArea': '3 / 2' }}><span className="n">08</span><b>Student result</b><span className="s">Only once confirmed</span></div>
            </div>
            <p className="arch__states"><span>in_progress</span><i>›</i><span>submitted</span><i>›</i><span>evaluating</span><i>›</i><span>graded</span><i>›</i><span className="g">released</span></p>
          </div>
        </div>
        <p className="tile__links"><a className="link" href="/qlai-arch">See the full architecture</a><a className="link" href="/#work">Back to projects</a></p>
      </div>
    </section>
  )
}
