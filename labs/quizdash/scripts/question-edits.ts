// Source file number and original line number. Pinned in question-sources.ts.
export const omit=new Set('0-762 0-5040 0-9382 0-31218 0-36990 0-37362 0-48980 0-53628 0-4444 0-13434 0-13470 0-1232 0-2886 0-4094 0-4774 0-13730 1-4025 1-4049 1-10646 1-12189 1-34317'.split(' '))
export const edits:Record<string,string>={
  '1-1506':"On Friends, who returns from China with Ross as his girlfriend?",
  '1-1534':"On Friends, who does Phoebe marry in season ten?",
  '1-1553':"On Friends, what is the name of Phoebe's scientist boyfriend?",
  '1-16489':"On Friends, who played Chandler's mother, Nora Bing?",
  '1-16503':"On Friends, who played Chandler Bing's father?",
  '1-16818':"On Friends, what is the name of Ross and Rachel's baby?",
  '1-16846':"On Friends, what are the names of Monica and Chandler's adopted twins?",
  '1-28340':"On Friends, which playground equipment frightens Rachel Green?",
  '0-25362':"Which country did Augusto Pinochet rule from 1973 to 1990?",
  '0-19864':"How many voting seats are in the US House of Representatives?",
  '0-134':"Which symbol conventionally represents the imaginary unit in mathematics?",
  '0-45028':"How many French Open men's singles titles did Björn Borg win?"
}

// Omit disputed or dated keys, repeated facts, off-topic matches and vague prompts.
for(const id of `
0-26246 0-54336 6-5813 6-9303 8-18956 0-19042 8-21534 0-40794 0-46808 0-53322 0-28750 6-3924 8-19602 8-30317 8-19548 8-7055 8-20579 0-54996
0-29544 8-3387 8-28157 8-28685 0-30214 0-26152 0-45458 9-1119 0-2240
0-40886 0-54312 0-9086 0-10836 0-21632 0-33914
1-33194 1-25046 1-25870 1-34681 1-17496 1-25013 1-24966 1-29752 1-29724 1-24261 1-25006 1-1513 1-6492 1-28319
1-12784 1-17517 1-17545 1-3561 1-17426 1-16458 1-17531 1-17524 1-12805 1-17398 1-20577 1-19789 1-25213
4-18657 4-2121 4-2107 4-18688 4-11488 4-4549 4-16316 0-14674 0-28082 0-44886 0-36132 0-33782 2-28254
7-8299 7-7641 7-8285 7-8318 7-515 7-1412 7-477 7-3369 7-2137 7-1436 7-449 7-7524 7-3398
`.trim().split(/\s+/))omit.add(id)
Object.assign(edits,{
  '0-40760':'"Yes We Can" was one of Barack Obama’s presidential campaign slogans.',
  '0-43098':'In what year did Gerald Ford become president?',
  '0-51868':'Who was the first US president to serve two nonconsecutive terms?',
  '0-31994':'In which present-day country was Joseph Stalin born?',
  '8-19581':'Which Philippine president was ousted by the 1986 People Power Revolution?',
  '8-20824':'Who took office as president of Mexico in December 2006?',
  '0-16448':'Which US senator spoke for over 24 hours against the Civil Rights Act of 1957?',
  '0-28118':'What type of angle measures more than 90° and less than 180°?',
  '0-24998':'Which formula gives the volume of a sphere of radius r?',
  '0-43122':"Counting the top 1 as row one, what is row five of Pascal's triangle?",
  '0-7804':'What fraction of a base unit does the prefix "atto-" denote?',
  '9-13152':"What is Mercury's spin-orbit resonance?",
  '0-48304':'Who is the main protagonist of the 1985 film Back to the Future?',
  '1-29696':"On The Office, which role does Steve Carell's wife Nancy play?",
  '1-25835':"What is Stanley's last name on The Office?",
  '0-44766':'Who broke the modern MLB color barrier with the Brooklyn Dodgers in 1947?',
  '9-334':'Which structure does the Greek root adeno- refer to?',
  '9-14261':'What are the bones in the fingers and toes called?',
  '8-12628':'Which US president gave the famous "Ich bin ein Berliner" speech in 1963?',
  '1-28326':'On Friends, which character did Phoebe mug when they were both teenagers?',
  '1-17384':"On Seinfeld, where in Italy is George's paternal family from?",
  '1-1937':"On Seinfeld, what does Elaine steal from Puddy's car?",
  '1-16510':"On Seinfeld, what is the first name of Jerry's father?",
  '1-17538':"On Seinfeld, what is the first name of Elaine's boss Mr. Peterman?",
  '1-19803':"On The Simpsons, who is Lisa's second-grade teacher?",
  '1-32084':"Homer's mother is named Mona Simpson in The Simpsons.",
  '1-3849':"In The Simpsons, how much does Homer pay for Professor Frink's matter transporter?",
  '1-20556':"On The Simpsons, what is the name of the long-lost son of Mr. Burns?",
  '4-16276':'How many tournaments make up a calendar-year Grand Slam in tennis?',
  '4-16295':'Which of the four tennis Grand Slam tournaments is the oldest?',
  '4-11893':"Who faced John McEnroe in the 1983 Wimbledon men's singles final?",
  '4-11919':'Where and when did John McEnroe win his last Grand Slam singles title?',
  '4-11881':'When and where did John McEnroe win his first Grand Slam singles title?',
  '4-8168':'Which score cannot end a standard seven-point tennis tiebreak?',
  '0-14556':'In the usual tennis calendar, which Grand Slam tournament comes last?',
  '3-30879':"Which actress appeared in the 1998 video for Will Smith's song Miami?"
})

for (const id of '3-29170 3-17274 3-39081 3-20359 3-2331 2-10912 0-14486 3-30294 3-22706'.split(' '))omit.add(id)
Object.assign(edits,{
  '3-32476':"What was the title of George Michael's 1987 solo debut album?",
  '3-38258':"What was the name of Pearl Jam's debut studio album, released in 1991?",
  '3-31311':"What was the title of Celine Dion's first English-language album, released in 1990?",
  '3-16776':"What was the title of Carrie Underwood's 2005 debut album?",
  '0-21300':'Which of these Beatles albums has no band members on its front cover?'
})
const possessives=/\b(Cosmo|Jerry|Elaine|George|Kramer|Costanza|Krusty|Wiggum|Grandpa|Springfield|Stanley|Chandler|Dwight|Pam|Homer|Frink|Puddy|Boba Fett|Skywalker|Vader|Yoda|McEnroe)s\b/g
export function editPrompt(id:string,original:string){
  return edits[id]??original.replace(possessives,"$1's")
}

for(const id of `
9-15918 8-22150 1-17482 8-21325 8-16540 8-17259 8-16660 8-19567 6-2388 6-6879 8-13677 8-13211 8-12209 8-7902
0-52824 0-39334 0-15984 0-43014 0-14010 0-20168 0-43934 0-27486 0-15916 9-9054 9-77 9-13792 9-15932 9-689
0-34854 0-15506 0-35600 0-52668 0-44956 0-22508 0-48862 5-4678 8-18263 8-15644 8-14455 1-24268 1-25367
`.trim().split(/\s+/))omit.add(id)
Object.assign(edits,{
  '0-24200':'Who painted the famous frescoes on the ceiling of the Sistine Chapel?',
  '0-44224':'Who carved the marble David displayed in Florence’s Accademia Gallery?',
  '0-26656':'How many dots are on a standard six-sided die in total?',
  '0-23226':'How many pairs of chromosomes are in a typical human skin cell nucleus?',
  '0-33308':'How many copies of a typical autosomal gene does a diploid human cell contain?',
  '0-29712':'How many hours does one human circadian cycle take, approximately?',
  '0-3062':'What are the long, contractile structures inside a skeletal muscle fiber called?',
  '0-53640':'In which organ are the islets of Langerhans found?',
  '0-632':'Whose acceptance speech did Kanye West interrupt at the 2009 MTV Video Music Awards?',
  '0-25816':'The sportswear brand Nike is named for the Greek goddess of what?',
  '0-26856':'On what date did the 2016 Rio Olympics hold its closing ceremony?',
  '0-30156':'For which film did Leonardo DiCaprio win his first Best Actor Oscar?',
  '0-43806':'In which generation did the Fairy type debut in the core Pokémon games?',
  '0-49336':'How many permanent, naturally flowing rivers does Saudi Arabia have?',
  '0-38370':'How are the members of the rock band Kings of Leon related?',
  '0-11704':'In which calendar year did the New Orleans Saints win Super Bowl XLIV?',
  '0-22770':'Which of these musicians played in Metallica before founding Megadeth?'
})
