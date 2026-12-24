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
  "A voucher for one excellent, completely unnecessary detour.",
  "A reminder to save the blurry picture, too.",
  "Permission to spend an unreasonable amount of time choosing a good song.",
];

export const appreciation = [
  {
    title: "The way you notice",
    text: "I appreciate the way you pay attention. A little detail can change how an entire day feels, and I’ve learned to slow down and look for those details because of you.",
  },
  {
    title: "The things you make",
    text: "I love seeing what happens when you follow an idea just because it interests you. There’s something lovely about watching you put a little of yourself into a thing that didn’t exist before.",
  },
  {
    title: "Being yourself",
    text: "I appreciate the way you have your own taste, your own opinions, and your own pace. I’m glad I’ve had the chance to get to know those parts of you.",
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
      "I thought of your bead bracelets when I was picking the colours for this place. I wanted to leave you a little green something to find for yourself.",
    ],
  },
};

type Memory = {
  label: string;
  title: string;
  text: string;
  photo?: { src: string; alt: string };
  audio?: string;
  video?: string;
};

// Add real dates and media from public/media here when you personalize the archive.
export const memories: Memory[] = [
  {
    label: "A place",
    title: "Taking the long way",
    text: "A page for a place worth remembering. I’d keep more than its name here. I’d keep the view, what the air felt like, and the little thing we’d probably remember differently.",
    photo: { src: "/media/winding-path.webp", alt: "Illustration of a winding path between green hills at sunset" },
  },
  {
    label: "A sound",
    title: "A song to come back to",
    text: "Some songs hold onto the feeling of a whole moment. This is a spot for one of those songs, and for the story it brings back.",
    photo: { src: "/media/archive-cassette.webp", alt: "A cassette and a brown portable tape player in the afternoon sun" },
  },
  {
    label: "An ordinary day",
    title: "One to tuck away",
    text: "This page is for an ordinary moment that felt worth keeping. The kind you only realize you’ll miss when you think about it later.",
    photo: { src: "/media/archive-crochet.webp", alt: "An orange crochet square and a mug on a sunlit wooden windowsill" },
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
      "I really ~~dont~~ do not have much to say on here to be honest. Only that you are my ~~nor~~ North Star, I know... what does that mean? North Star?",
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
