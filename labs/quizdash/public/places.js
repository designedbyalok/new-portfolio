// Indian states and cities a player can pick for the rankings. Used by the server, the web game and, through /api/places, the app.
// Elsewhere in the world a player can use the city their connection suggests, or just their country.
const list = {
  'Andaman and Nicobar Islands': 'Port Blair',
  'Andhra Pradesh': 'Amaravati,Anantapur,Eluru,Guntur,Kadapa,Kakinada,Kurnool,Nellore,Ongole,Rajahmundry,Tirupati,Vijayawada,Visakhapatnam,Vizianagaram',
  'Arunachal Pradesh': 'Itanagar,Naharlagun,Pasighat,Tawang',
  'Assam': 'Dibrugarh,Guwahati,Jorhat,Nagaon,Silchar,Tezpur,Tinsukia',
  'Bihar': 'Arrah,Begusarai,Bhagalpur,Bihar Sharif,Darbhanga,Gaya,Muzaffarpur,Patna,Purnia',
  'Chandigarh': 'Chandigarh',
  'Chhattisgarh': 'Bhilai,Bilaspur,Durg,Jagdalpur,Korba,Raigarh,Raipur',
  'Dadra and Nagar Haveli and Daman and Diu': 'Daman,Diu,Silvassa',
  'Delhi': 'Delhi,New Delhi',
  'Goa': 'Mapusa,Margao,Panaji,Ponda,Vasco da Gama',
  'Gujarat': 'Ahmedabad,Anand,Bharuch,Bhavnagar,Bhuj,Gandhidham,Gandhinagar,Jamnagar,Junagadh,Mehsana,Morbi,Nadiad,Navsari,Rajkot,Surat,Vadodara,Valsad,Vapi',
  'Haryana': 'Ambala,Bhiwani,Faridabad,Gurugram,Hisar,Karnal,Kurukshetra,Panchkula,Panipat,Rewari,Rohtak,Sirsa,Sonipat,Yamunanagar',
  'Himachal Pradesh': 'Dharamshala,Kullu,Manali,Mandi,Shimla,Solan',
  'Jammu and Kashmir': 'Anantnag,Baramulla,Jammu,Srinagar,Udhampur',
  'Jharkhand': 'Bokaro,Deoghar,Dhanbad,Hazaribagh,Jamshedpur,Ranchi',
  'Karnataka': 'Ballari,Belagavi,Bengaluru,Davanagere,Hassan,Hubballi-Dharwad,Kalaburagi,Mangaluru,Mysuru,Shivamogga,Tumakuru,Udupi,Vijayapura',
  'Kerala': 'Alappuzha,Kannur,Kochi,Kollam,Kottayam,Kozhikode,Malappuram,Palakkad,Thiruvananthapuram,Thrissur',
  'Ladakh': 'Kargil,Leh',
  'Lakshadweep': 'Kavaratti',
  'Madhya Pradesh': 'Bhopal,Dewas,Gwalior,Indore,Jabalpur,Ratlam,Rewa,Sagar,Satna,Ujjain',
  'Maharashtra': 'Ahilyanagar,Akola,Amravati,Chandrapur,Chhatrapati Sambhajinagar,Dhule,Jalgaon,Kalyan-Dombivli,Kolhapur,Latur,Mumbai,Nagpur,Nanded,Nashik,Navi Mumbai,Palghar,Panvel,Parbhani,Pimpri-Chinchwad,Pune,Ratnagiri,Sangli,Satara,Solapur,Thane,Vasai-Virar,Wardha',
  'Manipur': 'Imphal',
  'Meghalaya': 'Shillong,Tura',
  'Mizoram': 'Aizawl,Lunglei',
  'Nagaland': 'Dimapur,Kohima',
  'Odisha': 'Balasore,Berhampur,Bhubaneswar,Cuttack,Puri,Rourkela,Sambalpur',
  'Puducherry': 'Karaikal,Puducherry',
  'Punjab': 'Amritsar,Bathinda,Hoshiarpur,Jalandhar,Ludhiana,Mohali,Pathankot,Patiala',
  'Rajasthan': 'Ajmer,Alwar,Bharatpur,Bhilwara,Bikaner,Chittorgarh,Jaipur,Jaisalmer,Jodhpur,Kota,Pali,Sikar,Sri Ganganagar,Udaipur',
  'Sikkim': 'Gangtok,Namchi',
  'Tamil Nadu': 'Chennai,Coimbatore,Cuddalore,Dindigul,Erode,Hosur,Kanchipuram,Karur,Madurai,Nagercoil,Salem,Thanjavur,Thoothukudi,Tiruchirappalli,Tirunelveli,Tiruppur,Vellore',
  'Telangana': 'Hyderabad,Karimnagar,Khammam,Mahbubnagar,Nizamabad,Secunderabad,Warangal',
  'Tripura': 'Agartala',
  'Uttar Pradesh': 'Agra,Aligarh,Ayodhya,Bareilly,Ghaziabad,Gorakhpur,Greater Noida,Jhansi,Kanpur,Lucknow,Mathura,Meerut,Moradabad,Noida,Prayagraj,Saharanpur,Varanasi',
  'Uttarakhand': 'Dehradun,Haldwani,Haridwar,Nainital,Rishikesh,Roorkee,Rudrapur',
  'West Bengal': 'Asansol,Bardhaman,Darjeeling,Durgapur,Haldia,Howrah,Kharagpur,Kolkata,Malda,Siliguri'
}
export const states = Object.entries(list).map(([name,cities])=>({name,cities:cities.split(',')}))

/** Two-letter codes. Names come from the browser or the phone. */
export const countries = 'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'.split(' ')

// Other spellings that location databases use.
const regions = {'National Capital Territory of Delhi':'Delhi','NCT':'Delhi','Orissa':'Odisha','Uttaranchal':'Uttarakhand','Pondicherry':'Puducherry',
  'Union Territory of Puducherry':'Puducherry','Dadra and Nagar Haveli':'Dadra and Nagar Haveli and Daman and Diu','Daman and Diu':'Dadra and Nagar Haveli and Daman and Diu'}
const cities = {Bangalore:'Bengaluru',Bombay:'Mumbai',Calcutta:'Kolkata',Madras:'Chennai',Poona:'Pune',Gurgaon:'Gurugram',Allahabad:'Prayagraj',Mysore:'Mysuru',
  Mangalore:'Mangaluru',Belgaum:'Belagavi',Hubli:'Hubballi-Dharwad',Dharwad:'Hubballi-Dharwad',Shimoga:'Shivamogga',Gulbarga:'Kalaburagi',Bellary:'Ballari',Tumkur:'Tumakuru',
  Bijapur:'Vijayapura',Aurangabad:'Chhatrapati Sambhajinagar',Ahmednagar:'Ahilyanagar',Pimpri:'Pimpri-Chinchwad',Chinchwad:'Pimpri-Chinchwad',Pimpri_Chinchwad:'Pimpri-Chinchwad',
  Kalyan:'Kalyan-Dombivli',Dombivli:'Kalyan-Dombivli',Vasai:'Vasai-Virar',Virar:'Vasai-Virar',Cochin:'Kochi',Ernakulam:'Kochi',Trivandrum:'Thiruvananthapuram',Calicut:'Kozhikode',
  Trichur:'Thrissur',Alleppey:'Alappuzha',Baroda:'Vadodara',Pondicherry:'Puducherry',Vizag:'Visakhapatnam',Tiruchi:'Tiruchirappalli',Trichy:'Tiruchirappalli',Tuticorin:'Thoothukudi',
  Panjim:'Panaji',Nasik:'Nashik',Benares:'Varanasi',Sonepat:'Sonipat',Simla:'Shimla',Bhubaneshwar:'Bhubaneswar',Burdwan:'Bardhaman','Sahibzada Ajit Singh Nagar':'Mohali'}

/** One spelling per place, so neighbours land on the same board. */
export function tidyPlace({country,region,city}={}) {
  const text = v => typeof v==='string' && v.trim() ? v.trim().slice(0,60) : null
  if(!countries.includes(country)) country = null
  if(!country) return {country:null,region:null,city:null}
  region = text(region)
  city = text(city)
  if(country==='IN') {
    region = regions[region]??region
    // Aurangabad and Bijapur are also towns in other states, so a new name must be in the same state.
    const state = states.find(s=>s.name===region), now = cities[city]
    if(!state) region = city = null
    else if(now && state.cities.includes(now)) city = now
  }
  return {country,region,city}
}
/** 🇮🇳 from IN. */
export const flag = country => country ? String.fromCodePoint(...[...country].map(c=>127397+c.charCodeAt(0))) : ''
