"""
Words that count as a guess but are never the answer, on top of the word lists
in build_wordbank.py. The lists are a few years old and skip names, so modern
words, food and places live here. Length doesn't matter: the build keeps 4 to 8.
"""

MODERN = """
adblock airdrop airfryer airpod airpods android aesthete app apps avatar avatars backend barista baristas binge binged
bingeing bitcoin bitcoins blog blogged blogger bloggers blogging blogs bluetooth bokeh boomer boomers botox broadband bromance
browser browsers burner captcha catfish chatbot chatbots cancel checkout clickbait cloud cosplay covid coworker coworking cringe
cringey crypto cyborg dashcam deepfake delulu deepfakes desktop desktops devops dingbat dongle dongles doomer doxx doxxed download
downloads downtime drone drones ebike ebikes ebook ebooks edgelord email emailed emailing emails emoji emojis emoticon esports
facetime fandom fandoms fanfic fintech firmware firewall firewalls fitbit flexed foodie foodies freebie freemium freelance frontend
gaming gamer gamers gamify geotag ghosted ghosting gif gifs gigabyte glamping glowup google googled googles googling goated gonna
gotcha gotta gourmand hackathon hangry hashtag hashtags headset hoodie hoodies hotspot hotspots hoverfly inbox inboxes indie indies
influencer inkjet insta internet intranet iphone iphones ipad ipads iridium jpeg jpegs keypad keycap keycaps kimchi kinda kindle
kombucha laptop laptops legit linkedin listicle livestream login logins logout lockdown lofi malware mansplain meetup meetups megabyte meme
memes metadata metaverse microsd millennial mocktail mocktails modem modems mouthfeel motel motels multitask nerf nerfed netflix netizen
newbie newbies noob noobs nope offline offscreen oneday online onscreen onesie onesies outage outages outta paywall paywalls pdf
photobomb photoshop pickleball pilates pixel pixels playdate playlist playlists plushie plushies podcast podcasts podcaster popup popups
preorder prequel prequels powernap rando reboot reboots rebrand reddit reel reels refi remix remixes remixed retweet retweets ringtone
rizz robot robots roomba router routers scammer scammers screencap scrunchie selfie selfies sequel server servers sitcom sitcoms skincare
skype slack slay slayed smartphone smartwatch smartass sneaker sneakers snapchat snooze softlock sorta spam spammed spammer spoiler spoilers
spotify staycation streamer streamers sudoku sudokus supercut sus swipe swiped swiping tablet takeout taser tasers techie techies
telework texted texting texts tiktok timeout timeouts toolbar totes touchpad trackpad trackpads trainers tshirt tshirts tweeted tweeting twerk
twitch uber ubers unboxing unfollow unfriend unlike unmute unmuted unread unsub upcycle upcycled upload uploaded uploader uploads
upvote upvotes username vape vaped vapes vaping vibe vibed vibes vibing viral vlog vlogger vloggers vlogging vlogs voicemail voxel walkable
wanna webcam webcams webpage webpages webinar webinars website websites whatsapp whiteout widget widgets wifi wiki wikis wordle workout
workouts yeet yeeted yolo youtube youtuber zoomed zoomer zoomers zoom
okay okays yeah yeahs yup yups nah nope yikes oops whoa phew haha hehe hmmm brrr shhh yay yays woohoo yippee bestie besties bruh dude dudes
sista mum mums mummy mom moms mommy dad dads daddy grandma grandmas grandpa grandpas nana nanny hubby hubbies wifey kiddo kiddos doggo doggos pupper
lemme gimme dunno ain cuz lotta outta whatcha ciao hola namaste
"""

FOOD = """
acai aloo arancini arepa arepas atta aubergine avocados baba babka bagel bagels baklava bao baozi basmati bento bhaji bhajis bhel bhindi bibimbap biryani biryanis
boba brioche bruschetta bulgogi burger burgers burrata burrito burritos chaat chai chais chana chapati chapatis chapli chipotle chorizo churro churros chutney
ciabatta cilantro cortado croissant crostini curd curries daal dahi dal dals dhal dhokla dimsum donut donuts dosa dosas edamame empanada espresso
espressos falafel falafels feta focaccia fondue fries frappe froyo gelato ghee gnocchi gouda granola guac gulab gyoza gyros halal haldi halloumi halwa hummus
idli idlis jalapeno jalebi jeera kachori karahi katsu kebab kebabs keema kheer khichdi kofta koftas korma kormas kulfi kulfis kurkure ladoo ladoos laddu lassi lassis
latte lattes linguine macaron macarons macchiato maida makhani mango mangoes mangos masala masalas matcha mayo milkshake miso mocha mochas mochi modak momo momos mozzarella
muesli naan naans nacho nachos nutella oatmilk oreo oreos paella pakora pakoras palak paneer paneers panini paninis panna papad papads paratha parathas passata pasta pastas
pepsi pesto pestos pho pierogi pilau pizza pizzas poha poke prosecco puri puris quesadilla queso quiche quiches quinoa raita raitas ramen ravioli ricotta risotto rogan roti
rotis sabzi salami salsa salsas sambar samosa samosas sashimi satay schnitzel seitan sev shawarma sheekh sprite sriracha sushi sushis taco tacos tagine tahini takeaway
tandoor tandoori tapas tapioca tempura teriyaki thali thalis tikka tikkas tiramisu tofu toor tortilla tzatziki udon upma uttapam vada vadas vegan vegans veggie veggies vindaloo
wagyu wasabi ziti zucchini
"""

INDIA = """
achar anna auto autos baba babu bandhani bangle bangles bazaar bhai bhaiya bhangra bharat bindi bindis bollywood chacha chappal chappals chowk chunni crore crores dabba dada
dadi desi desis dhaba dhabas dharma dhol dhoti dhotis didi dupatta dupattas garba gharara ghagra guru gurus gully holi jaan jhumka jugaad kabaddi karma kathak khadi kirana kurta
kurtas kurti kurtis lakh lakhs lathi lehenga lehengas loot lungi lungis maidan mandi mandir masti mehendi mela melas mithai mojari nani nana paisa pallu pandit pani peon puja
pujas pyjama pyjamas rangoli rickshaw rupee rupees saree sarees sari saris salwar sherwani sitar sitars tabla tablas thela tiffin tiffins tilak yaar yatra yoga yogas yogi yogis
"""

# Places, people from them, languages, days, months, planets and holidays.
PLACES = """
accra adelaide aden afghan africa african africans agra ajmer akron alaska alaskan albania albanian albany alberta algeria algerian algiers allahabad alps alpine alsace amazon america
american americans amritsar amsterdam andes andorra angola angolan ankara antwerp arab arabia arabian arabic arabs arctic argentina arizona arkansas armenia armenian aruba asia asian asians
assam assamese athens atlanta atlantic atlantis auckland austin austria austrian avignon baghdad bahamas bahrain baku bali balinese balkan balkans baltic bangalore bangkok bangla bareilly
barcelona baroda basel basque basra bath bavaria beijing beirut belarus belfast belgian belgians belgium belgrade belize bengal bengali berber berlin bermuda berne bhopal bhutan bihar
bilbao bolivia bolivian bologna bolton bombay bonn bordeaux borneo bosnia bosnian boston botswana bradford brasilia brazil brazilian bremen brighton brisbane bristol britain british briton
britons brittany bronx brooklyn bruges brunei brussels bucharest budapest buffalo bulgaria burma burmese burundi cairo calcutta calgary calicut cambodia cambria cameroon camden canada canadian
canberra cannes canton cardiff carolina caribbean casablanca caspian catalan celtic chad chandigarh chelsea chennai chester chicago chile chilean china chinese cochin colombia
cologne colombo colorado columbia congo cordoba cork cornish cornwall corsica corsican costa coventry creole crete crimea croatia croatian cuba cuban cubans cuttack cyprus cypriot czech czechs
daegu dakar dakota dallas damascus danish danube darwin deccan delaware delhi denmark denver derby detroit devon dhaka doha dominica donegal dorset dover dresden dubai dublin dunedin durban durham
dutch earth ecuador edmonton egypt egyptian english erie eritrea essen essex estonia estonian eswatini ethiopia etna euro europe european everest exeter faridabad fiji fijian filipino finland finnish flemish flint
florence florida formosa france french fresno gabon gaelic galway gambia ganges gaza geneva genoa georgia georgian german germans germany ghana ghanaian ghent glasgow gloucester goan granada greece greek
greeks greenland grenada guam guinea gujarat gujarati gurgaon gurugram guwahati guyana gwalior haiti haitian hague hamburg hampton hanoi hanover harare harlem haryana havana hawaii hawaiian hebrew
helsinki himachal himalaya hindi hindu hindus hobart holland honduras honshu houston howrah hubli hudson hungary hyderabad ibiza iberia iceland idaho illinois imphal india indian indiana indians indore indus iowa ipswich
iran iranian iraq iraqi iraqis ireland irish islamabad israel israeli istanbul italian italians italy jaipur jaisalmer jakarta jamaica jamaican jammu japan japanese java javanese jersey jerusalem jodhpur jordan jhansi judea kabul
kannada kandy kansas kanpur karachi kashmir kashmiri kathmandu kent kentucky kenya kenyan kenyans kerala kiev kigali kingston kochi kolkata konkani korea korean koreans kosovo kota kozhikode kuwait kuwaiti kyiv kyoto kyushu lagos
lahore laos laotian lapland latin latino latvia latvian lebanon ladakh leeds leicester leipzig lesotho liberia libya libyan lima lincoln lisbon liverpool london lucknow ludhiana lusaka luxembourg
luxor lyon lyons macau madagascar madras madrid madurai maine malawi malay malaysia maldives mali malian malta maltese malmo manali manchester mangalore mangaluru manhattan manila manipur marathi marseille maryland mathura mauritius
mecca medina meghalaya melbourne memphis mersey mexican mexicans mexico miami michigan milan milanese milwaukee minsk missouri mizoram monaco mongol mongolia montana montreal montreux morocco moroccan moscow mozambique
mughal mumbai munich muscat mussoorie myanmar mysore mysuru nagaland nagpur nairobi namibia nantes naples nashik nashville navajo nebraska nepal nepali nepalese nevada newark newcastle niagara nicosia
niger nigeria nigerian nile noida nordic norfolk norman normandy norway norwich norwegian nottingham oakland oceania odessa odisha ohio okinawa oklahoma olympia oman omani ontario ooty orkney orlando oregon orissa
orleans osaka oslo ottawa oxford pacific pakistan palermo palestine palma panama panipat paraguay paris parisian parma patiala patna pennines persia persian perth peru peruvian peshawar petra phoenix pisa pittsburgh plymouth poland pole poles
polish pompeii portland porto portugal prague preston pretoria provence prussia prussian puebla puducherry pune punjab punjabi pushkar pyongyang qatar qatari quebec queens quito raipur rajasthan rajkot ranchi reading reno
rhine rhodes riga rishikesh riviera riyadh roman romania romanian romans rome rotterdam rouen rourkela russia russian russians rwanda rwandan sahara saigon salem salzburg samoa samoan sanskrit santiago sardinia
saudi saudis saxon scotland scots scottish seattle seine semitic senegal seoul serbia serbian seville sevilla shanghai sheffield shetland shillong shimla siam siberia siberian sicilian sicily sikkim silesia simla
sinai sindh sindhi singapore slavic slovak slovakia slovenia sofia solapur somali somalia somerset spain spaniard spanish sparta spartan srinagar stockholm stuttgart sudan sudanese suez suffolk sumatra surat suriname surrey
sussex swahili swansea sweden swede swedes swedish swiss sydney syria syrian syrians tahiti taipei taiwan tallinn tamil tamils tampa tangier tanzania tasmania tehran telangana telugu tennessee texan texans texas
thai thailand thais thames thane thrissur tibet tibetan tibetans tirana togo tokyo toledo tonga toronto toulouse trieste trinidad tripoli tripura troy trojan trojans tucson tulsa tunis tunisia turin turk turkey
turkish turks tuscan tuscany tyrol udaipur uganda ugandan ujjain ukraine ulster umbria urdu uruguay utah utrecht uzbek valencia vadodara valletta vancouver varanasi vatican venetian venice vermont verona vicenza vienna vietnam viking
vikings virginia visakhapatnam volga wales warsaw welsh wembley wessex windsor wisconsin wuhan wyoming yemen yemeni yiddish york yorkshire yukon yunnan zagreb zambia zambian zanzibar zealand zurich zulu zulus
monday mondays tuesday tuesdays thursday sunday sundays friday fridays saturday january february march april june july august october november december
mercury venus mars jupiter saturn uranus neptune pluto
xmas yule noel advent easter lent diwali deepavali holi eid ramadan ramzan navratri dussehra onam pongal lohri rakhi rakshabandhan hanukkah kwanzaa halloween
bible quran torah buddha buddhist hinduism hindu islam islamic muslim muslims sikh sikhs jain jains jewish catholic christian satan santa disney lego mario tesla toyota honda nike adidas marvel batman superman pokemon
"""

# Slurs, kept out of every list because guesses are shown to other players.
# Written in ROT13 so nobody has to read them here. Matches whole words, with or without an S.
BLOCKED = """
avttre avttn snttbg snt xvxr fcvp puvax tbbx cnxv jrgonpx genaal qlxr pbba qnexvr qnexl tbyyljbt envturnq enturnq xnssve puvaxl fnzob fcnfgvp ergneq wncf
"""


def words(text):
    return {w.upper() for w in text.split() if w.isalpha() and w.isascii()}


def guesses():
    return words(MODERN) | words(FOOD) | words(INDIA) | words(PLACES)


def blocked():
    import codecs
    base = words(codecs.decode(BLOCKED, "rot13"))
    return base | {w + "S" for w in base} | {w[:-1] + "IES" for w in base if w.endswith("Y")}
