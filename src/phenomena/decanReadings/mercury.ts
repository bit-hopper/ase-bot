/**
 * Mercury's reading for each of the 36 decan cards: the reply under a "Mercury enters the Five of Swords." post (or
 * "slips back into", when Mercury is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Mercury is thought, speech, messages and the way the dots get connected, so each line is about
 * words and the mind. Each line is the card's upright divinatory meaning in Waite's *Pictorial Key* (not a description
 * of the picture: no figures, objects or scenery), put in simple, plain, gently poetic words: say the feeling
 * outright, never a vague figure of speech.
 *
 * The lines are IMPERSONAL: they state the card's meaning as a theme and never address the reader ("you", "your"),
 * because a line that talks to one person reads as a prediction and often will not fit the reader. Voice is otherwise
 * the same as the Moon's and the Sun's (spec §9.5): warm, never coaching, no clinical, Victorian-moralizing or
 * religious wording. Mercury takes about ten days on average to get through a decan, but retrograde loops split that
 * up: a typical stay between posts is about a week (5 to 8 days), and about two weeks, up to about eight weeks, when a
 * retrograde passes through. So these never say "today".
 */
export const MERCURY_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Planning ahead, talking through possibilities, and finding the courage to say the bigger idea out loud.",
  three_of_wands: "Sure, steady thinking, a venture in motion, and a capable ally who helps put ideas into words.",
  four_of_wands: "Warm, easy conversation in a safe, harmonious place, and the simple pleasure of finished work.",

  // Taurus: Pentacles
  five_of_pentacles: "Money worries and going without, and the lonely feeling of being left out of the conversation.",
  six_of_pentacles: "Generous words, a fair give and take, and the comfort of sharing freely and receiving gratefully.",
  seven_of_pentacles: "Weighing up what effort has earned, going over the details again, and mixed thoughts about whether it paid off.",

  // Gemini: Swords
  eight_of_swords: "Criticism, restriction, and thoughts going in circles, with conflict making the way out hard to see.",
  nine_of_swords: "Worry and disappointment, with the mind replaying the worst and the bright side hard to see.",
  ten_of_swords: "Pain, tears, and sadness as a hard story reaches its last line, with few words left to say.",

  // Cancer: Cups
  two_of_cups: "Love, friendship, and a meeting of minds, with each word understood as it was meant.",
  three_of_cups: "Merriment, good stories shared, a matter settled happily, and the healing that comes from laughing together.",
  four_of_cups: "Weariness and boredom with the usual chatter, and a good offer going unnoticed while attention drifts inward.",

  // Leo: Wands
  five_of_wands: "Competition and striving, ideas colliding in lively debate, and friction that sharpens thinking more than it stings.",
  six_of_wands: "Good news announced, a long-held hope coming true, and words that land and are listened to.",
  seven_of_wands: "Courage in debate, a stronger position to argue from, and ideas defended with confidence.",

  // Virgo: Pentacles
  eight_of_pentacles: "Careful drafts, patient craftsmanship with words, and the satisfaction of skill improving through practice.",
  nine_of_pentacles: "Prudence, sharp discernment, and an unhurried mind secure in what it has accomplished.",
  ten_of_pentacles: "Family stories, lessons handed down, and words that build something meant to last.",

  // Libra: Swords
  two_of_swords: "Two arguments held in careful balance, a truce, tender words chosen gently, and no verdict yet.",
  three_of_swords: "Separation, absence, a painful break, and hard words said or left unsaid, with sorrow and delay.",
  four_of_swords: "Retreat into quiet, solitude, and rest for a busy mind, with quiet watchfulness while thoughts settle.",

  // Scorpio: Cups
  five_of_cups: "Grief over what was lost, thoughts replaying what was said and unsaid, and something good still remaining.",
  six_of_cups: "Old stories, old friends getting in touch, and fond memories of childhood and earlier days.",
  seven_of_cups: "Ideas multiplying faster than they can be sorted, imagination and daydreams, and nothing solid yet.",

  // Sagittarius: Wands
  eight_of_wands: "Swiftness, messages flying, quick answers, and momentum carrying things toward a happy end.",
  nine_of_wands: "Strength under opposition, weariness from explaining and defending, and a pause or delay that tests staying power.",
  ten_of_wands: "A heavy load, success with extra weight, too many threads and replies, and the work of carrying them all.",

  // Capricorn: Pentacles
  two_of_pentacles: "Playfulness, quick shifts between topics, messages to answer, and complications cropping up.",
  three_of_pentacles: "Skilled work getting noticed, minds working well together, and a good name growing.",
  four_of_pentacles: "Discreet, guarded words, holding tight to what is secure, and protecting what was passed down.",

  // Aquarius: Swords
  five_of_swords: "A sharp exchange won at too high a cost, standing lost with others, and little left to celebrate.",
  six_of_swords: "A way through the trouble, a move from noisy talk toward clearer conversation, and a practical step toward calmer days.",
  seven_of_swords: "A clever plan or workaround, hope mixed with doubt, and a risk that the words turn into a quarrel.",

  // Pisces: Cups
  eight_of_cups: "Moving on, as words and habits that no longer fit fall away and something chased matters less than it seemed.",
  nine_of_cups: "Contentment, a wish come true, and a full, easy mind satisfied with what it has.",
  ten_of_cups: "Conversation that feels like coming home, with love, belonging, and a heart at rest.",
};
