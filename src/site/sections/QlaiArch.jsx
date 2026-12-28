/* eslint-disable react/prop-types */
// /qlai-arch: how QuickLearnAI fits together.
// One box of the QuickLearnAI architecture; scroll.js draws the wires between boxes from data-wire on the map.
function SysNode({ id, icon, name, sub, port }) {
  return (
    <div className="sys__node" data-id={id}>
      <span className="sys__ic"><img src={`/assets/icons/${icon}.svg`} alt="" width="22" height="22" /></span>
      <span className="sys__txt"><b>{name}</b><small>{sub}</small></span>
      {port && <span className="sys__port">{port}</span>}
    </div>
  )
}

export default function QlaiArch() {
  return (
    <section className="section subpage" id="arch" aria-labelledby="arch-h">
      <div className="wrap">
        <div className="section-head">
          <h1 id="arch-h">QuickLearnAI architecture and stack</h1>
          <p>Node serves user management. Flask serves the AI APIs.</p>
        </div>
        <div className="grid">
          <div className="span-12 arch sys glass" role="img" aria-label="High-level architecture of QuickLearnAI. The React and Vite client on port 5173 calls three servers: the Node Express server on port 3001 through VITE_API_URL, the Flask server on Uvicorn on port 5001 through VITE_GEN_PROXY, and the Socket.IO server on port 5002 through VITE_SOCKET_URL. The Node server also proxies AI requests to Flask through AI_API_URL. Node and Flask both read and write MongoDB and Redis.">
            <p className="arch__title"><span>High-level architecture · QuickLearnAI</span><span>React · Express · Flask · Socket.IO · MongoDB · Redis</span></p>
            <div className="sys__map">
              <div className="sys__tier"><p className="sys__k">Frontend</p>
                <SysNode id="client" icon="react" name="Client" sub="React / Vite" port=":5173" />
              </div>
              <div className="sys__tier"><p className="sys__k">Backend</p>
                <SysNode id="node" icon="nodejs" name="Node server" sub="Express" port=":3001" />
                <SysNode id="flask" icon="flask" name="Flask server" sub="Uvicorn" port=":5001" />
                <SysNode id="socket" icon="websocket" name="Socket server" sub="Socket.IO" port=":5002" />
              </div>
              <div className="sys__tier"><p className="sys__k">Data</p>
                <SysNode id="mongo" icon="mongodb" name="MongoDB" sub="Document database" />
                <SysNode id="redis" icon="redis" name="Redis" sub="In-memory store" />
              </div>
            </div>
            <p className="sys__ai">Flask serves the AI: coding evaluation · YouTube to flash cards · PDF and PPT chat · quizzes and mind maps · question banks · live quizzes</p>
          </div>
        </div>
        <p className="tile__links"><a className="link" href="/qlai-code">See how code is evaluated</a><a className="link" href="/#work">Back to projects</a></p>
      </div>
    </section>
  )
}
