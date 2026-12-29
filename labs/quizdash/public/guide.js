// Keep the topic artwork and metadata at the shared URL. Only interactive
// invitations, challenges and shared scores enter the match picker automatically.
const query = new URLSearchParams(location.search)
if(query.has('room') || query.has('play') || query.has('challenge')) {
  const target = new URL('/', location.origin)
  target.searchParams.set('topic',document.body.dataset.topic)
  for (const key of ['room','n','party','challenge']) if (query.has(key)) target.searchParams.set(key,query.get(key))
  location.replace(target.href)
}
