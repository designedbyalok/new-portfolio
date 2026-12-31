// Where the picture logo topics ("app-logos", "car-logos" and so on) may be shown. Set one to false, then
// run `bun run build:site` and deploy: that platform's topic list loses them, and the server stops dealing them to it.
// The iPhone app reads its list from the site, so this works for copies already installed.
// "logos" itself is words only and always stays.
export type Platform = 'web' | 'ios'
export const LOGO_PICTURES: Record<Platform, boolean> = { web: true, ios: true }

export const isLogoTopic = (id: string) => id.endsWith('-logos')
export const isLogoPicture = (image?: string) => !!image && /^art\/[a-z]+-logos\//.test(image)
export const showsTopic = (platform: Platform, id: string) => LOGO_PICTURES[platform] || !isLogoTopic(id)
/** The Daily Quiz and mixed games go to both platforms, so they hold logos only when both may show them. */
export const inMixed = (id: string) => showsTopic('web', id) && showsTopic('ios', id)
/** Browsers name their site on every POST and socket, and mark other requests. The apps do neither. */
export const platformOf = (req: Request): Platform => req.headers.has('Origin') || req.headers.has('Sec-Fetch-Site') ? 'web' : 'ios'
export const HIDDEN = 'Logo pictures are not available here. Pick another topic.'
