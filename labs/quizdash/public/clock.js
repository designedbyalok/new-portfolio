// The server's clock, as this device sees it. Players in one match show each screen at the same moment, and an answer
// carries the time it was given, so a slower connection costs nobody points. See "One clock" in PROTOCOL.md.
// Keep in step with MatchClock in MatchSocket.swift.
const KEEP = 8

export function matchClock(now = () => performance.now()) {
  let samples = []
  /** Three in four are at least this quick. */
  const usual = () => samples.map(s=>s.trip).sort((a,b)=>a-b)[Math.floor(samples.length*.75)]
  return {
    /** A new connection may take another route, and the device may have slept. */
    reset() { samples = [] },
    /** What to send. It also tells the server how long a round trip takes. */
    ask: () => ({action:'sync',t:now(),...(samples.length&&{rtt:Math.round(usual())})}),
    /** The server's reply to one of those. */
    hear({t,now:server}) {
      const at = now(), trip = at-t
      if(!(trip>=0)) return
      samples = [...samples,{trip,ahead:server-(t+at)/2}].slice(-KEEP)
    },
    get ready() { return samples.length>0 },
    /** A server time on this device's clock. The quickest round trip has the least room for error. */
    local(server) { return server-samples.reduce((a,b)=>b.trip<a.trip?b:a).ahead }
  }
}
