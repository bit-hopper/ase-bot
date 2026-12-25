/**
 * Jupiter's reading for each of the 36 decan cards: the reply under a "Jupiter enters the Five of Swords." post (or
 * "slips back into", when Jupiter is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Jupiter is growth, generosity, optimism and the wide view, so each line is about expansion and
 * what a season of plenty or perspective looks like. Each line is the card's upright divinatory meaning in Waite's
 * *Pictorial Key* (not a description of the picture: no figures, objects or scenery), put in simple, plain, gently
 * poetic words: say the feeling outright, never a vague figure of speech.
 *
 * The lines are IMPERSONAL: they state the card's meaning as a theme and never address the reader ("you", "your"),
 * because a line that talks to one person reads as a prediction and often will not fit the reader. Voice is otherwise
 * the same as the Moon's, the Sun's, Mercury's, Venus's and Mars's (spec §9.5): warm, describes rather than instructs,
 * no clinical, Victorian-moralizing or religious wording. Jupiter takes about 120 days (four months) on average to get
 * through a decan, but retrograde loops split that up: a typical stay between posts is about seven weeks (6 to 9), and
 * about four months, up to about ten months, when a retrograde passes through. So these speak of a season, never of
 * "today".
 */
export const JUPITER_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "A season of planning far ahead, exploring wide possibilities, and finding the courage to step beyond what is familiar.",
  three_of_wands: "Established strength, an enterprise growing wider, and a capable ally lending help, all with optimism running high.",
  four_of_wands: "Harmony and a safe place to rest, hard work finished and enjoyed, and a generous mood among the people closest.",

  // Taurus: Pentacles
  five_of_pentacles: "A lean season of want and money trouble, with the hurt of feeling left out and optimism hard to hold on to.",
  six_of_pentacles: "Generosity in giving and receiving, gifts shared freely, and a present sense of plenty.",
  seven_of_pentacles: "A pause to weigh what long effort has earned, with mixed feelings about the growth so far and how much more is wanted.",

  // Gemini: Swords
  eight_of_swords: "Restriction, harsh criticism, and conflict, with the future looking smaller and narrower than it really is.",
  nine_of_swords: "Worry and disappointment, a low stretch when hopes feel far away and troubles seem larger than they are.",
  ten_of_swords: "Pain, tears, and deep sadness at an ending, with the loss feeling very large and optimism out of reach.",

  // Cancer: Cups
  two_of_cups: "Love, friendship, and a strong affinity, with warmth and generosity given freely on both sides.",
  three_of_cups: "Merriment and plenty, a matter concluded happily, and a warm, generous mood that helps old hurts heal.",
  four_of_cups: "Weariness and boredom with all that is on offer, and a generous chance going unnoticed.",

  // Leo: Wands
  five_of_wands: "Competition and striving on every side, many big ambitions at once, and friction that adds more energy than it drains.",
  six_of_wands: "Triumph, good news, and hope fulfilled, with a season of success that others share in and celebrate.",
  seven_of_wands: "Courage and confidence, the stronger position held in a debate or contest, and enough generosity to leave room for others.",

  // Virgo: Pentacles
  eight_of_pentacles: "Skilled work and steady craftsmanship, a preparing stage where patient effort slowly widens what is possible.",
  nine_of_pentacles: "Prudence, good judgment, and a comfortable sense of safety, with plenty enjoyed as the reward of accomplishment.",
  ten_of_pentacles: "Family, home, and a lasting legacy, with gains that build over many years and benefit everyone.",

  // Libra: Swords
  two_of_swords: "A truce, tender feelings held with care, and a choice postponed, with nothing decided until the whole situation is clearer.",
  three_of_swords: "A painful break or separation, with sorrow, absence, and delay, and a hopeful outlook hard to keep.",
  four_of_swords: "Retreat, solitude, and watchful rest, a quiet season for recovering strength and taking the long view.",

  // Scorpio: Cups
  five_of_cups: "Sorrow over a loss, and disappointment at hopes that fell short, with some comfort still left.",
  six_of_cups: "Warm memories, nostalgia for childhood, and gratitude for what earlier years gave.",
  seven_of_cups: "Imagination running big, daydreams, and a wide choice of tempting wishes, with nothing solid yet.",

  // Sagittarius: Wands
  eight_of_wands: "Swift progress, messages arriving quickly, and rising optimism as things move toward a happy end.",
  nine_of_wands: "Resilience and strength under opposition, with a pause or delay, and hope that holds on through weariness.",
  ten_of_wands: "A heavy load of work and responsibility, with success that has grown so large it is tiring to carry.",

  // Capricorn: Pentacles
  two_of_pentacles: "Playfulness and good cheer, with several things going at once, messages to answer, and small complications mixed in.",
  three_of_pentacles: "Skilled work and growing renown, with recognition for ambitious projects that many capable people share in.",
  four_of_pentacles: "The comfort of security and a protective hold on what is owned, with generosity held back.",

  // Aquarius: Swords
  five_of_swords: "A hollow win, loss of standing with others, and a victory that feels smaller than the effort behind it.",
  six_of_swords: "A way through hard times, a practical step toward calmer days, and a broader outlook once the worst is behind.",
  seven_of_swords: "A bold scheme, big hopes with an uncertain outcome, and a risk of quarrel.",

  // Pisces: Cups
  eight_of_cups: "Moving on from what no longer satisfies, because it matters less than once thought, with a pull toward something bigger.",
  nine_of_cups: "Contentment, a wish fulfilled, and a full-hearted satisfaction that is happy to be shared.",
  ten_of_cups: "Love, belonging, and a happy home, with a heart at rest and a feeling that nothing is missing.",
};
