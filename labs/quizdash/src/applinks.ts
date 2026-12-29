// apple-app-site-association: lets invite links open the iOS app or its App Clip.
// Apple's CDN fetches it about once a day per device install, so serving it from the
// Worker costs almost nothing on the free plan and guarantees the JSON content type.
export const APPLE_TEAM = 'XLXN7ZG58J'
export const APP_ID = APPLE_TEAM + '.com.designedbyalok.quizdash'
export const CLIP_ID = APP_ID + '.Clip'
export const AASA_PATH = '/.well-known/apple-app-site-association'

export function appSiteAssociation() {
  return {
    applinks: {
      details: [{
        appIDs: [APP_ID],
        // Only invite and challenge links open the app. Topic pages and the lobby stay on the web.
        components: [
          { '/': '/', '?': { room: '?*' }, comment: 'Private room, mixed topics' },
          { '/': '/quiz/*', '?': { room: '?*' }, comment: 'Private room on a topic' },
          { '/': '/quiz/*', '?': { play: '?*' }, comment: 'Shared result: play this topic' },
          { '/': '/', '?': { challenge: '?*' }, comment: 'Async challenge, mixed topics' },
          { '/': '/quiz/*', '?': { challenge: '?*' }, comment: 'Async challenge on a topic' },
          { '/': '/', '?': { friend: '?*' }, comment: 'Friend link' }
        ]
      }]
    },
    appclips: { apps: [CLIP_ID] }
  }
}

export function aasaResponse() {
  return new Response(JSON.stringify(appSiteAssociation()), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' }
  })
}
