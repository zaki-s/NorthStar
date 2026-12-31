// Replace the sample questions, notes, memories, and letter with your own words.

export const welcome = {
  introduction: "I wanted to build you something, tiny activities to do, things to discover and see or even listen, pages to turn as well and a letter I’ve been trying to write... \n at the end though",
  secretNotes: [
    "Oh, youve found the dangling star!!! nice nice!! p.s  ukiniclick tena you can get something new",
    "Feel free kutumia the long route!!",
    "Here’s a tiny flower for your lovely hair.",
  ],
};

export const questions: Array<{
  question: string;
  choices: string[];
  answer: number;
  wrong: string;
  right: string;
  anyAnswerCorrect?: boolean;
  responses?: string[];
  playTrack?: string;
  video?: string;
  videoAnswer?: number;
}> = [
  {
    question: "What’s kinda non existent, but still there? Is as the night and kinda grants the owner luck?",
    choices: ["A wishing star", "A wand", "Black ass", "Swali gani hizi??"],
    answer: 2,
    wrong: "Good guess. But what do you usually say nikiwa lucky????  ring a bell?",
    right: "Found it. One lucky ass",
  },
  {
    question: "What did we we call that one old picture of yours",
    choices: ["Such a cute photo", "Gremlin", "Regular kids photo", "Young Kikuyu boy"],
    answer: 3,
    wrong: "Clearly youre just JOKING!! I mean, you know what it is, right?",
    right: "Exactly. Such a good fond memory and joke, i have that phot safely tucked away!!",
  },
  {
    question: "What’s something that we have in common, okay among the things we have in common.",
    choices: ["Creativity", "FUNNY!", "Wholesome", "Love for music", "Big backs", "love for movies", "tbh all of them"],
    answer: 6,
    anyAnswerCorrect: true,
    wrong: "Yeah thats about right.... crazy right?",
    right: "aye MAMI.... THATS THE SCENARIO OF THE BEST CASE!!",
    responses: [
      "Yeah thats about right.... crazy right?",
      "Yeah thats about right.... crazy right?",
      "Yeah thats about right.... crazy right?",
      "Yeah thats about right.... crazy right?",
      "Yeah thats about right.... crazy right?",
      "Yeah thats about right.... crazy right?",
      "aye MAMI.... THATS THE SCENARIO OF THE BEST CASE!!",
    ],
    video: "/media/full price.mp4",
    videoAnswer: 6,
  },
  {
    question: "Whats the song that we like singing along tu together?",
    choices: ["Hold yuh by Gyptian", "Tena by Harmonize", "OTD by Njerae", "Unajua by Gilad"],
    answer: 3,
    wrong: "Uhm not quite right, but you know what it is, right?",
    right: "Yeah you really have a gooooooood singing voice its crazy!!!",
    playTrack: "/media/GILAD ft Wendy Kimani - UNAJUA LYRICS.mp3",
  },
];

export const thisOrThat = [
  { question: "Uhm better activity", choices: ["Bowling", "Picnic"], replies: ["Fond memories yeah? Sip n' throw right", "A picnic does sound nice and serene. Beautiful!!"] },
  { question: "Where are we going?", choices: ["On the scenic route", "Wherever the music takes us"], replies: ["Windows down, then.", "You get the first song."] },
  { question: "Movie Genre", choices: ["Comedy", "Horror"], replies: ["Kinda obvious youd pick this!!!", "Are you even terry?? You picking thi!!!"] },
  { question: "Where are we going?", choices: ["On the scenic route", "Wherever the music takes us"], replies: ["Windows down, then.", "You get the first song."] },
];

export const mysteryNotes = [
  "I made you click this!!!",
  "A reminder to save the blurry picture, too. Sometimes its not the clearest pictures that are the most memorable.",
  "A voucher for one excellent brilliant individual, redeemable for a KFC meal of your choice!! Use code TERRYROCKS77 on me.",
];

export const appreciation = [
  {
    title: "The way you Care",
    text: "I appreciate how you care, for others(i know youll say probably its only to you) but i really do and that reallly shows ones character and humanity.",
  },
  {
    title: "The things you make",
    text: "I love seeing what happens when you follow an idea just because it interests you. From the inception of the idea to full on completion of it. Plus i absolutely adore how creative you are, you are brilliant and i hope you do know that!!",
  },
  {
    title: "Being yourself",
    text: "I appreciate the way you have your own taste, your own opinions, and your own pace. Its lovely seeing you talk about your interests and passions. And also being a meat enthusiast of course!!",
  },
];

type TeddyNote = { title: string; paragraphs: string[] };

// Replace these drafts with your own words for each paw.
export const teddyNotes: Record<"left" | "right", TeddyNote> = {
  left: {
    title: "For the things you make",
    paragraphs: [
      "...and I've come to realise that I'll always order the same thing at the restaurant,",
      "ill always skim the menu to see the one thing i like,",
      "5 star, even a 10 star, ill always look for it,",
      "it will always be the same meal ill go for,",
      "my first choice will always be the same,",
      "and if its not there on the menu,",
      "it'll truly break my heart,",
      "and I’ll leave the place,",
      "to go looking for it,",
      "in another place,",
      "till I find it.",
    ],
  },
  right: {
    title: "One more thing, Terry",
    paragraphs: [
      "I genuinely hope youre doing okay and doing great! And Happy new year as well!!",
    ],
  },
};

type Memory = {
  label: string;
  title: string;
  text: string;
  photo?: { src: string; alt: string; position?: string; zoom?: number; zoomOrigin?: string };
  audio?: string;
  video?: string;
};

// Add real dates and media from public/media here when you personalize the archive.
export const memories: Memory[] = [
  {
    label: "Broadwalk memory",
    title: "Taking the long way",
    text: "We went to broadwalk, i genuinely just remember the walk there and ngl it was a good walk",
    photo: { src: "/media/broadwalk-memory.jpg", alt: "T" },
  },
  {
    label: "Another b.walk memory",
    title: "A memory to keep",
    text: "Such a good day it was, a core memory fr for me i hope it is one for you too as well!",
    photo: { src: "/media/broadwalkcolored-memory.jpg", alt: "A" },
  },
  {
    label: "Goated day!!",
    title: "We are weird",
    text: "We took so long to actually go to Garden city, so many things happened, remmeber the ka squichy toy you were well... squishing.",
    photo: { src: "/media/cuteterryandzaki-memory.jpg", alt: "T" },
  },
  {
    label: "A feeling",
    title: "Reaching out",
    text: "Juust had to have this in here",
    photo: { src: "/media/damn-memory.jpg", alt: "A" },
  },
  {
    label: "Goofy ass People",
    title: "We are funny",
    text: "See what i was saying, we took a good chunk of time to get out of the house... in kabiria",
    photo: { src: "/media/goofyasses-memory.jpg", alt: "T" },
  },
  {
    label: "Pretty Lady",
    title: "Stunning!!",
    text: "I mean, you are stunning, and this is a good memory of you, my sister was also here pia. Really love this photo of you1!",
    photo: { src: "/media/prettyterry-memory.jpg", alt: "A" },
  },
  {
    label: "Cool ass People",
    title: "Aura",
    text: "Cool looking individuals",
    photo: { src: "/media/socool-memory.jpg", alt: "A" },
  },
  {
    label: "A japanesey moment",
    title: "Easy peasy....",
    text: "I dont kno what that sign is called in japanese but its cute",
    photo: { src: "/media/terryandzakijapanesy-memory.jpg", alt: "T." },
  },
  {
    label: "What a day!!",
    title: "Miniso ventures",
    text: "Such a cool photo of us and idk its realy really nice that we get to do these things which are so simple yet so fun and fulfilling",
    photo: { src: "/media/terryandzakiminiso-memory.jpg", alt: "T" },
  },
  {
    label: "At this point hatutaki kutoka????",
    title: "Mbona hatutoki kwa nyumba??",
    text: "#",
    photo: { src: "/media/terryandzakiouting-memory.jpg", alt: "t" },
  },
  {
    label: "A memory",
    title: "One to tuck away",
    text: "Even though they are alot of memories in the same day, i cherish all of them for they are treasured beyond measure",
    photo: { src: "/media/terryandzakioutingagain-memory.jpg", alt: "T" },
  },
  {
    label: "Pretty Lady",
    title: "Stunning!",
    text: "Youre such a pretty and stunning lady, briliant, witty and intelligent and most of all funny asf. And in this photo you look so adorable, makes me want to hug you and squeeze you.",
    photo: { src: "/media/terrycutephoto-memory.jpg", alt: "A" },
  },
  {
    label: "A distant yet close memory",
    title: "Exhilirating",
    text: "This photo lives in my favourites because on this day i was so anxious and nervous because of you. Crazy but like i said, ill always go for the same thing on the menu. Always!! ",
    photo: { src: "/media/terryinngong-memory.jpg", alt: "A" },
  },

  {
    label: "Jealous",
    title: "I am",
    text: "I am jealous because from my owwn transgressions i am not in the position to experience this with you, the closeness to you. Such a cute photo of us!! Heavily cherished and treasured.",
    photo: { src: "/media/zakiandterry-memory.jpg", alt: "A" },
  },
  {
    label: "Aura",
    title: "We were NOT sober",
    text: "Yeah this is the day we bought liquor and cooked while drunk, what a day and we sang the whole night!!!! ",
    photo: { src: "/media/zakiandterryaura-memory.jpg", alt: "A" },
  },
];

type Track = { title: string; src: string; artist?: string };

// Put audio files in public/media. The first track is selected by default.
export const mixtapeTracks: readonly [Track, ...Track[]] = [
  { title: "Happy", artist: "Novito cover", src: "/media/Happy - Novito cover.mp3" },
  { title: "Little Orbit", src: "/media/little-orbit.mp3" },
  { title: "Unajua", artist: "Gilad ft. Wendy Kimani", src: "/media/GILAD ft Wendy Kimani - UNAJUA LYRICS.mp3" },
  { title: "Hold Yuh", artist: "Gyptian", src: "/media/Hold You (Hold Yuh) - Gyptian (Lyrics).mp3" },
  { title: "Hold Yuh (Instrumental)", artist: "Gyptian", src: "/media/Gyptian Hold Yuh instrumental.mp3" },
  { title: "Tena", artist: "Harmonize", src: "/media/Harmonize - Tena (Official Music Video).mp3" },
];
export const narration: string | undefined = undefined;

// Wrap abandoned wording in ~~ to show it crossed out on the handwritten page.
export const letter = {
  recipient: "Terry",
  greeting: "Hi Terry,",
  parts: [
    [
      "I really ~~dont~~ do not have much to say on here to be honest. Only that you are my ~~nor~~ North Star, I know... what does that mean Zaki?? North Star?",
      "You really ground me on ~~alot~~ a lot of fronts, you regulate me in more ways as well. I spiralled in a way, and I know it's bad, I do not know how I got here. But I do know one thing for sure, if you were here it would not have gotten this far.",
      "That’s why I say you're my North Star.",
      "I know I do not deserve an audience from you at all, I do not know what’s wrong with me. And i’d understand if you didn't even get to this part of this whole app, but I guess you reading this part means you made it here.",
      "Terry, you are an outstanding individual and I do not know why i keep ~~fucking it up~~ messing it up. You bring the best out of me, you are the funniest when we are together and that makes me so happy. You are so creative and innovative and it is always a joy of mine seeing you in ~~the zone~~ your element.",
      "You are always ready to help me out and I do not know why I keep messing this up.\nI've lost my way ~~most~~ more times than I would like to admit, but somehow, through all the chaos, you have remained to be my North Star.",
      "And not even in the losing of my way but even in the finding of my way, my mind finds itself wishing you were here. For in negatives and positives alike, in the chaos and the calm, in the fall and the rise my thoughts somehow find their way back to you.",
      "Again I do not know why I keep messing this up, I keep hurting the one person that I should not be hurting at all! I am terribly sorry, sijui niseme aje ama vipi kusema ukweli, sometimes I wish I just had a time machine or something to revert all the damage I have done. I am sorry in all ways or forms that can take,\nYou are a very wholesome lady, in all essence of the word itself... you are",
      "And I know I sound like a broken record right now, saying all this.",
      "And to be honest my lady, you are too well tangled in my soul! \nI still want to get a koi fish tattoo with you, I still want to get my 1st piercing with you, I still would love moving in with you",
      "And in my eyes ~~youll~~ you will always be art, and I keep smearing the paint on the canvas, I am really sorry.", 
      "But you will always be..... \n   my North Star Terry",
    ],
  ],
  question: "If you ever feel like talking, would you like to go on a picnic or go watch Avengers with me?",
  signoff: "Hasta...",
};

export const story = { welcome, questions, thisOrThat, mysteryNotes, appreciation, teddyNotes, memories, mixtapeTracks, narration, letter };
export type Story = typeof story;
