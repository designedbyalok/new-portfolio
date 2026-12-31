import {info} from '../public/lobby.js'
// How the longer categories are laid out: a heading, a look and its topics.
//   cards    the category's colour with a drawing, in a row that scrolls sideways
//   squares  a picture with its name underneath, in two rows that scroll sideways
//   list     plain rows, or posters side by side for films, shows and people
// A topic that isn't named here joins the last shelf, or the first if it is a film or show about many titles.
export const shelves={
  India:[
    ['All About India','cards','india-gk indian-states indian-festivals desi-nostalgia indian-railways'],
    ['States and Regions','squares','andhra-telangana bihar-jharkhand goa gujarat himachal kashmir karnataka kerala ladakh madhya-pradesh maharashtra north-east-india odisha punjab rajasthan tamil-nadu uttar-pradesh uttarakhand west-bengal'],
    ['Cities','squares','ahmedabad amritsar bengaluru chennai delhi hyderabad jaipur kochi kolkata lucknow mumbai pune varanasi'],
    ['Culture and History','list','indian-gods ramayana-mahabharata indian-slang ancient-india mughal-rajput maratha-history freedom-struggle indian-monuments']],
  Movies:[
    ['All About Movies','cards','movies hollywood film-cast directors oscars'],
    ['Indian Cinema','cards','bollywood bollywood-90s bollywood-golden bollywood-dialogues indian-cinema south-cinema'],
    ['Directors and Actors','list','christopher-nolan shah-rukh-khan'],
    ['Franchises','cards','marvel dc james-bond disney-pixar movie-sagas'],
    ['Films','list','']],
  'TV shows':[['Kinds of Shows','cards',''],['Shows','list','']],
  Music:[
    ['All About Music','cards','music albums instruments pop-stars'],
    ['Indian Music','squares','ar-rahman bollywood-songs golden-voices indian-music indian-pop-indie'],
    ['By Decade','cards','music-1980 music-1990 music-2000'],
    ['Bands and Genres','list','beatles classic-rock rock hip-hop k-pop']],
  Sports:[
    ['All About Sports','cards','sports indian-sports olympics us-sports'],
    ['Cricket','squares','cricket ipl indian-cricket cricket-world-cups cricket-rules'],
    ['Football','cards','football football-world-cup premier-league football-legends'],
    ['More Sports','list','kabaddi badminton tennis hockey chess formula-1 motogp basketball boxing-mma wwe athletics baseball gridiron']],
  World:[
    ['All About the World','cards','general-knowledge geography history flags capitals'],
    ['Places','squares','africa asia europe japan usa indian-geography landmarks waterways'],
    ['Facts and Puzzles','cards','firsts-records true-false-myths odd-one-out languages currencies'],
    ['History and Myth','list','ancient-egypt greece-rome indian-history explorers-kings world-wars mythology art-myth']],
  Science:[
    ['All About Science','cards','science nature scientists elements math-computing computer-science'],
    ['Animals and Earth','squares','animals birds big-cats dogs-cats dinosaurs ocean weather'],
    ['Space','cards','space space-missions isro'],
    ['How Things Work','list','physics chemistry biology human-body medicine psychology']],
  Tech:[
    ['All About Tech','cards','gadgets inventions tech-history artificial-intelligence'],
    ['Brands and Devices','squares','iphone android smartphones apple-mac google microsoft elon-tesla-ev'],
    ['Code and the Web','list','programming web-development cybersecurity social-media']],
  Gaming:[
    ['All About Games','cards','gaming retro-games mobile-games board-games sports-games'],
    ['Games and Consoles','list','minecraft gta pokemon bgmi-shooters blizzard-games nintendo playstation-xbox']],
  Arts:[
    ['Books and Words','cards','books childrens-books indian-books shakespeare sherlock-holmes english-words'],
    ['Art and Design','list','indian-arts comics architecture photography cameras design-fonts']],
  // Only the topics that are live: some still wait for pictures, and logo pictures can be switched off (src/logo-pictures.ts).
  Logos:[
    ['All About Logos','cards','logos indian-logos brand-logos'],
    ['On the Street','squares','car-logos food-logos shop-logos fashion-logos bank-logos travel-logos'],
    ['On Your Screen','list','app-logos media-logos game-logos tech-logos code-logos']].map(([head,look,ids])=>[head,look,ids.split(' ').filter(id=>info[id]).join(' ')]).filter(([,,ids])=>ids),
  Lifestyle:[
    ['On the Move','cards','cars indian-cars supercars motorcycles travel'],
    ['Fame and Fashion','list','celebrities indian-celebrities fashion sneakers-watches'],
    ['Play and Fitness','cards','toys-games lego yoga-fitness yoga-poses']]
}
/** Puts a category's topics on its shelves in the order named above, and leaves out empty shelves. */
export function arrange(name,ids) {
  const list=shelves[name].map(([head,look,named])=>({head,look,named:named.split(' '),ids:[]}))
  for(const id of ids) (list.find(s=>s.named.includes(id))??list.at(['TV shows','Movies'].includes(name)&&info[id].format!=='poster'?0:-1)).ids.push(id)
  const place=(s,id)=>s.named.includes(id)?s.named.indexOf(id):s.named.length
  return list.filter(s=>s.ids.length).map(s=>({...s,ids:s.ids.toSorted((a,b)=>place(s,a)-place(s,b))}))
}
