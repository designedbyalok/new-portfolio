// Topic selection is separate from the adapters. More specific rules win first.
export interface Topic {
  id:string
  group: RegExp
  match: RegExp
  category?: string
  title?:string
  intro?:string
  symbol?:string
  skip?:RegExp
}
const tv=/^television$/i,film=/^(movies|Film)$/,music=/^music$/i,sport=/^sports$/i
const politics=/^(history|world|politics)$/i,game=/^(Video Games|video-games)$/,animals=/^animals$/i
const world=/^(world|geography)$/i,sci=/^(Science & Nature|science-technology)$/
const pack=(id:string,title:string,category:string,group:RegExp,match:RegExp,intro:string,symbol:string,skip?:RegExp):Topic=>
  ({id,title,category,group,match,intro,symbol,skip})
export const topics:Topic[]=[
  pack('friends','Friends','TV shows',tv,/\bFriends\b.*\b(?:Ross|Rachel|Joey|Phoebe|Chandler|Monica|Geller|Central Perk|Gunther|Janice|Buffay|Green|Bing|Tribbiani)\b|\b(?:Ross|Rachel|Joey|Phoebe|Chandler|Monica|Geller|Central Perk|Gunther|Janice|Buffay|Bing|Tribbiani)\b.*\bFriends\b/i,'Revisit the six friends, their apartments and the stories behind their favorite hangouts.','a burnt orange sofa under a café pendant'),
  pack('office-us','The Office US','TV shows',tv,/\bthe office\b/i,'Step into the Scranton branch for questions about coworkers, office parties and Dunder Mifflin.','a desk phone beside a stack of printer paper',/\b(?:British|UK|U\.K|Gervais|Brent|Slough|BBC|Gareth|Wernham)\b/i),
  pack('seinfeld','Seinfeld','TV shows',tv,/\bSeinfeld\b/i,'Remember the odd jobs, neighbors and misunderstandings of Jerry, Elaine, George and Kramer.','an apartment buzzer beside a bowl of cereal'),
  pack('simpsons','The Simpsons','TV shows',tv,/\bThe Simpsons\b/i,'How well do you know the families, businesses and landmarks of Springfield?','a pink glazed doughnut under a blue sky'),
  pack('doctor-who','Doctor Who','TV shows',tv,/\b(?:doctor who|tardis|daleks?|cyberm[ae]n|gallifrey|time lords?)\b/i,'Travel with the Doctor through regenerations, companions and the TARDIS.','a blue police box'),
  pack('cartoons','Cartoons','TV shows',/^(Cartoon & Animations)$/i,/.*/,'Match the characters and shows from classic and modern cartoons.','a stack of animation cels'),
  pack('anime','Anime','TV shows',/^Japanese Anime & Manga$/i,/.*/,'Recall the characters, studios and stories of anime and manga.','a paper lantern beside an ink brush'),
  pack('tv-1990s','1990s TV','TV shows',tv,/\b(?:1990s|90s)\b/i,'Revisit the shows, casts and catchphrases that defined television in the 1990s.','a chunky television with a curved screen'),
  pack('tv-mix','TV rewind','TV shows',/^Television$/,/.*/,'From sitcoms to sci-fi, match performers and story details to shows from across the decades.','a hand holding a retro TV remote',/friends|office|seinfeld|simpsons|breaking bad|game of thrones|ted lasso|doctor who|tardis/i),
  pack('presidents','US presidents','Politics',politics,/\b(?:president|presidents|presidential|white house|electoral college)\b/i,'Trace US election campaigns and the people who have lived in the White House.','a white portico framed by blue columns',/france|french|egypt|mexic|soviet|austria|brazil|german|philipp|italy|india|poland|russia|africa|argentin|venezuela|haiti|canada|israel|cuba|united nations|ireland|pakistan|indonesia|south korea|finland|turkey|china|portugal|iran|chile|iraq|swiss|australia|Panama|colombia/i),
  pack('world-leaders','World leaders','Politics',politics,/\b(?:prime minister|president|chancellor|premier|leader|politician|mandela|gandhi|churchill|gorbachev|castro|thatcher|mao|lenin|stalin|nehru|blair|political party)\b/i,'Match leaders to their countries and turning points in political history.','a row of microphones at a summit'),
  pack('oscars','The Oscars','Movies',film,/\b(?:oscars?|academy awards?)\b/i,'Match the films, performers and crafts that earned recognition at the Academy Awards.','a golden spotlight on an opened envelope'),
  pack('star-wars','Star Wars films','Movies',film,/\bstar wars\b/i,'Visit the planets, ships and behind-the-scenes stories of a galaxy far away.','a desert horizon with twin suns'),
  pack('bond','James Bond films','Movies',film,/\b(?:james bond|007|bond film|bond movie)\b/i,'Recall the actors, locations and gadgets of the long-running spy series.','a black bow tie on a midnight blue background'),
  pack('pixar','Pixar','Movies',film,/\bpixar\b/i,'Name the films, characters and stories from Pixar.','a desk lamp lighting a small ball'),
  pack('disney','Disney','Movies',film,/\b(?:disney|mickey mouse|walt disney)\b/i,'From animated classics to live-action stories, test what you remember of Disney.','a castle silhouette at dusk',/\bpixar\b/i),
  pack('horror','Horror films','Movies',film,/\b(?:horror|slasher|frankenstein|dracula|zombie|ghost)\b/i,'Face the monsters, directors and films of horror cinema.','a single lit window in a dark house'),
  pack('animation','Animation','Movies',film,/\b(?:animated|animation|cartoon film)\b/i,'Match animated films to the characters and studios behind them.','a pencil beside a sheet of animation paper'),
  pack('film-cast','Movie roles','Movies',film,/\b(?:actor|actress|played|plays|portrays?|portrayed|starred|stars|voiced)\b/i,'Recognize a film from a role, or name the performer who brought it to life.','two theater seats in a red velvet cinema'),
  pack('beatles','The Beatles','Music',music,/\b(?:the beatles|lennon|mccartney|ringo starr|george harrison)\b/i,'Follow the band from Liverpool through its records, collaborations and solo careers.','a striped crosswalk with four pairs of footsteps'),
  ...[1980,1990,2000].map(year=>pack('music-'+year,year+'s music','Music',music,new RegExp('\\b'+String(year).slice(0,3)+'\\d(?:s)?\\b'),'Rediscover the performers, hit singles and album releases of the '+year+'s.',['a neon cassette','a silver CD and wired earbuds','an MP3 player with a click wheel'][(year-1980)/10])),
  pack('rock','Rock bands','Music',music,/\b(?:rock|metal|punk|grunge|nirvana|led zeppelin|black sabbath|rolling stones|radiohead|pink floyd|metallica|guns n|green day|ac\/dc|aerosmith|oasis)\b/i,'Connect guitar riffs, lead singers and album titles with the bands behind them.','a cherry red electric guitar',/daft punk/i),
  pack('hip-hop','Hip hop','Music',music,/\b(?:hip[- ]hop|rap|rapper)\b/i,'Follow the artists, albums and early years of hip hop.','a microphone on a turntable',/\brock\b/i),
  pack('classical','Classical music','Music',music,/\b(?:classical|orchestra|symphony|composer|beethoven|mozart|bach)\b/i,'Match composers, works and instruments from classical music.','a violin resting on sheet music'),
  pack('country','Country music','Music',music,/\bcountry (?:music|singer|song|artist)\b|\b(?:nashville|grand ole opry)\b/i,'Recall the singers, songs and stories of country music.','a cowboy hat on a wooden chair'),
  pack('olympics','The Olympics','Sports',sport,/\bolympi(?:c|cs|ad|an|ans)\b/i,'Visit Summer and Winter Games through host cities, medalists and memorable events.','a copper torch with a bright flame'),
  pack('basketball','Basketball','Sports',sport,/\b(?:basketball|NBA|WNBA|lakers|chicago bulls|celtics|michael jordan|lebron james)\b/i,'From courtside rules to legendary players, test your knowledge of basketball.','a ball passing through a hoop'),
  pack('baseball','Baseball','Sports',sport,/\b(?:baseball|mlb|home runs?|yankees|red sox|pitcher|dodgers|world series|babe ruth)\b/i,'Step up to the plate for questions on ballparks, seasons and the World Series.','a worn leather mitt and a baseball',/poker|cricket|softball/i),
  pack('gridiron','American football','Sports',sport,/\b(?:super bowl|nfl|quarterback|touchdown|american football)\b/i,'Take on NFL teams, famous quarterbacks and Super Bowl history.','an oval football over white yard lines'),
  pack('tennis','Tennis','Sports',sport,/\b(?:tennis|wimbledon|federer|nadal|serena williams|us open|french open|australian open|grand slam)\b/i,'Meet the players and tournaments behind the biggest moments on court.','a yellow tennis ball bouncing off red clay',/golf|tiger woods|table tennis|rugby|baseball|poker|grand slam of/i),
  pack('hockey','Ice hockey','Sports',sport,/\b(?:hockey|nhl|stanley cup)\b/i,'Skate through NHL teams, trophies and famous players.','a hockey puck and a stick',/field hockey/i),
  pack('board-games','Board games','Gaming',/^Board Games$/,/.*/,'Move from the chessboard to tabletop strategy, cards and family game night.','two dice and a wooden pawn'),
  pack('pokemon','Pokémon games','Gaming',game,/\bpok[eé]mon\b/i,'Recall the regions, types and mechanics of the Pokémon games.','a field guide beside tall grass'),
  pack('nintendo','Nintendo games','Gaming',game,/\b(?:nintendo|mario|zelda|metroid|kirby|wii|donkey kong|smash bros|game boy|gamecube)\b/i,'Revisit console generations, platformers and adventures from Nintendo.','a red handheld game console',/pok[eé]mon/i),
  pack('blizzard-games','Blizzard games','Gaming',game,/warcraft|starcraft|diablo|hearthstone|overwatch|blizzard entertainment/i,'Travel from fantasy worlds to team shooters in a tour of Blizzard games.','an ice crystal against a dark blue storm'),
  pack('computer-science','Computers','Science',/^Science: Computers$/,/.*/,'Decode common computing terms, programming languages and hardware.','a glowing silicon chip'),
  pack('math','Math puzzles','Science',/^Science: Mathematics$/,/.*/,'Think through shapes, patterns and quick calculations against the clock.','a calculator with a folded graph'),
  pack('big-cats','Cats big and small','Science',animals,/\b(?:cats?|kittens?|feline|leopards?|lions?|tigers?|jaguars?|cheetahs?|pumas?|lynx)\b/i,'Identify feline behavior and the wild relatives of domestic cats.','a large paw print next to a tiny one',/sea lion|tiger shark|lionfish|catfish|tiger moth/i),
  pack('ocean-life','Ocean life','Science',animals,/\b(?:whales?|coral|ocean|marine|sharks?|dolphins?|octopus|squid|lobsters?|jellyfish|seahorses?|starfish|walrus|sea lions?|seals?|sea turtles?)\b/i,'Dive into the habitats and behavior of marine animals.','a jellyfish with luminous tentacles'),
  pack('human-body','The human body','Science',sci,/\b(?:human|body|brain|bones?|liver|eyes?|skelet\w+|muscles?|kidneys?|pancreas|heart|lungs?|teeth|skin|stomach|ears?)\b/i,'Explore the organs, senses and structures of the human body.','a luminous anatomical heart',/death|dead|disease|cancer|drug|medicine|surgery|brain damage|poison|injury|treatment|blood pressure|animal|whale|dog|cat |insect|shark/i),
  pack('chemistry','Chemistry','Science',sci,/\b(?:chemical|chemistry|element|atom|molecule|periodic)\b/i,'Work through elements, reactions and the periodic table.','a glass flask of blue liquid',/film|movie|band|song/i),
  pack('physics','Physics','Science',sci,/\b(?:physics|gravity|newton|einstein|quantum|electron|proton|velocity)\b/i,'Test forces, energy and the scientists who measured them.','a swinging pendulum'),
  pack('biology','Biology','Science',sci,/\b(?:biology|cell|dna|gene|photosynthesis|species|evolution)\b/i,'Follow cells, genetics and the living world.','a leaf under a magnifying glass',/film|movie/i),
  pack('geology','Geology','Science',sci,/\b(?:geology|volcano|earthquake|mineral|igneous|tectonic|fossil)\b/i,'Read the Earth through rocks, volcanoes and deep time.','a cut geode'),
  pack('dinosaurs','Dinosaurs','Science',animals,/\bdinosaurs?\b/i,'Name the dinosaurs and the ages they lived in.','a fossil skull in profile'),
  pack('dogs','Dogs','Science',animals,/\b(?:dogs?|puppies|canine|breeds?)\b/i,'Identify dog breeds and what makes each one distinct.','a paw print and a collar',/hot dog|dogfish|prairie dog/i),
  pack('birds','Birds','Science',animals,/\b(?:birds?|eagle|owl|penguin|parrot|sparrow)\b/i,'Match birds to their habitats, habits and names.','a feather beside a nest'),
  pack('insects','Insects','Science',animals,/\b(?:insects?|bees?|ants?|butterfl(?:y|ies)|beetles?)\b/i,'Look closely at insects, from bees to beetles.','a beetle on a leaf'),
  pack('waterways','Rivers and lakes','World',world,/\b(?:rivers?|lakes?|waterfall|falls|tributary|nile|amazon river|mississippi river|danube|lake superior)\b/i,'Follow famous rivers, lakes and waterfalls across the map.','a turquoise river winding between hills',/falls in|falls on|falls under|falls asleep|lake city|lake placid/i),
  pack('usa','US geography','World',world,/\b(?:U\.?S\.?(?:A\.?)? state|American state|United States|California|Hawaii|Alaska|Texas|New York City|florida|arizona|las vegas|chicago|los angeles)\b/i,'Explore American landmarks, cities and state geography.','a red sandstone arch under a big sky',/president|war|military|capital|populat|army|governor|constitution/i),
  pack('mythology','Mythology','World',/^Mythology$/,/.*/,'Match deities, creatures and legends to the traditions that tell their stories.','a thunderbolt between marble pillars'),
  pack('art-history','Art history','World',/^Art$/,/.*/,'Look behind the canvases and sculptures that shaped art history.','a palette dotted with thick oil paint'),
  pack('world-wars','The world wars','World',/^history$/i,/\b(?:world war|WWI|WWII|WW1|WW2|D-Day|Normandy|Pearl Harbor|Versailles|Stalingrad)\b/i,'Place the campaigns, alliances and events of the two world wars in context.','a folded historical map and a compass'),
  pack('ancient-greece','Ancient Greece','World',/^history$/i,/\b(?:ancient greece|greek|athens|sparta|olympia)\b/i,'Walk through the cities, wars and ideas of ancient Greece.','a marble column against a blue sky',/greek yogurt|greek salad/i),
  pack('ancient-rome','Ancient Rome','World',/^history$/i,/\b(?:ancient rome|roman empire|caesar|colosseum|gladiator)\b/i,'Recall the rulers, buildings and daily life of ancient Rome.','a stone arch and a laurel'),
  pack('landmarks','Landmarks','World',world,/\b(?:landmark|eiffel|statue of liberty|taj mahal|great wall|colosseum|pyramids?|big ben|machu picchu)\b/i,'Recognize famous places from the stories and cities around them.','a postcard of a monument'),
  pack('africa','Africa','World',world,/\bafrica/i,'Explore the countries, cities and landscapes of Africa.','a baobab tree on open ground',/african american|south africa only/i),
  pack('asia','Asia','World',world,/\basia/i,'Travel across the countries, capitals and landmarks of Asia.','a paper fan and a distant mountain'),
  pack('europe','Europe','World',world,/\beurope/i,'Cross Europe through its countries, cities and borders.','a railway platform and a folded map'),
  pack('cars','Cars','Lifestyle',/^Vehicles$/i,/.*/,'From first models to famous marques, test what you know about cars.','a small car in profile'),
  pack('celebrities','Celebrities','Lifestyle',/^Celebrities$/i,/.*/,'Match public figures to the work and moments they are known for.','a camera flash and a velvet rope'),
  pack('comics','Comics','Arts',/^Comics$/i,/.*/,'Recall the heroes, creators and publishers of comics.','an open comic panel'),
  {id:'world-politics',group:/^Politics$/,match:/.*/},
  {id:'football',group:sport,match:/\b(?:soccer|fifa|premier league|champions league|manchester united|la liga|real madrid|world cup|uefa)\b/i,skip:/cricket|rugby|hockey|ski|baseball|golf/i},
  {id:'albums',group:music,match:/\balbum\b/i},
  {id:'directors',group:film,match:/\bdirect(?:ed|or|ors|ing)\b/i},
  {id:'capitals',group:world,match:/\bcapital (?:city )?of\b/i,skip:/former|once|previous|original|ancient|first|known as|until|empire|when|capital of the world/i},
  {id:'space',group:sci,match:/\b(?:space|universe|planets?|mars|moon|astronaut|galaxy|stars?|saturn|venus|jupiter|solar|asteroid|telescope|orbit)\b/i},
  {id:'music',group:/^Music$/,match:/.*/},
  {id:'movies',group:/^Film$/,match:/.*/},
  {id:'gaming',group:/^Video Games$/,match:/.*/},
  {id:'science',group:/^Science & Nature$/,match:/.*/},
  {id:'history',group:/^History$/,match:/.*/},
  {id:'geography',group:/^Geography$/,match:/.*/},
  {id:'nature',group:/^Animals$/,match:/.*/},
  {id:'sports',group:/^Sports$/,match:/.*/}
]
