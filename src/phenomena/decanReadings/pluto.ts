/**
 * Pluto's reading for each of the 36 decan cards: the reply under a "Pluto enters the Five of Swords." post (or
 * "slips back into", when Pluto is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Pluto is depth, power, roots, what lies underneath and the slow remaking of it, so each line is
 * about what a very long, deep change looks like inside that card. Each line is the card's upright divinatory meaning
 * in Waite's *Pictorial Key* (not a description of the picture: no figures, objects or scenery), put in simple, plain,
 * gently poetic words: say the feeling outright, never a vague figure of speech.
 *
 * The lines are IMPERSONAL: they state the card's meaning as a theme and never address the reader ("you", "your"),
 * because a line that talks to one person reads as a prediction and often will not fit the reader. Voice is otherwise
 * the same as the Moon's, the Sun's, Mercury's, Venus's, Mars's, Jupiter's, Saturn's, Uranus's and Neptune's (spec
 * §9.5): warm, describes rather than instructs, no clinical, Victorian-moralizing or religious wording. Pluto takes
 * about 7.1 years on average to get through a decan (about four to ten years for most, because its orbit is uneven),
 * but retrograde loops split that up: a typical stay between posts is about 189 days (about six months), and up to
 * about 7.2 years at the 90th percentile. Every Pluto visit includes a retrograde, so there is no separate retrograde
 * figure. So these speak of depth and roots, never of "today", a season, or a count of years.
 */
export const PLUTO_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Planning with serious intent, possibilities with real power in them, and the courage to step far beyond what is comfortable.",
  three_of_wands: "Established strength, an enterprise with great power behind it, and a capable ally whose help makes a real difference.",
  four_of_wands: "Harmony, a safe place to rest, and finished work enjoyed, with a belonging that has deep roots.",

  // Taurus: Pentacles
  five_of_pentacles: "Want and money trouble, with the hurt of feeling left out, and a hard, clear honesty about what is truly needed.",
  six_of_pentacles: "Gifts and generosity, with giving and receiving showing who holds the power, and a present prosperity that changes whoever it reaches.",
  seven_of_pentacles: "Weighing what effort has earned, with business and barter that run deeper than they look, and results that take a very long time to show.",

  // Gemini: Swords
  eight_of_swords: "Restriction, harsh criticism, and conflict, with an intense, trapped feeling and a pressure to get to the cause of it.",
  nine_of_swords: "Worry and disappointment, a low stretch of intense, heavy thoughts that feel larger than they are.",
  ten_of_swords: "Pain, tears, and deep sadness at an ending, with the full weight of the loss felt and a vast quiet around it.",

  // Cancer: Cups
  two_of_cups: "Love, friendship, and a deep affinity, a union with real gravity that changes both sides.",
  three_of_cups: "Merriment and a matter concluded in plenty, shared joy resting on old, strong ties, and a healing that lasts.",
  four_of_cups: "Weariness and boredom, a heavy stillness, and an offer overlooked because attention has turned inward.",

  // Leo: Wands
  five_of_wands: "Competition and striving on all sides, a struggle over who holds power, with friction that reshapes everyone in it.",
  six_of_wands: "Triumph and good news, a hope fulfilled, and a success that carries real authority and influence.",
  seven_of_wands: "Courage and a stronger position, held in debate and competition over something that cannot be given up.",

  // Virgo: Pentacles
  eight_of_pentacles: "Skilled work and craftsmanship in a preparing stage, with a deep, quiet commitment that slowly shapes who is doing the work.",
  nine_of_pentacles: "Prudence, discernment, and a sense of safety and accomplishment, with an abundance that rests on something deeper than ease.",
  ten_of_pentacles: "Family, home, and lasting gain, with a legacy of great weight and deep roots across many generations.",

  // Libra: Swords
  two_of_swords: "A truce in careful balance, tender feelings held carefully, and nothing decided, because the question is too big to answer lightly.",
  three_of_swords: "Separation and absence, sorrow, and delay, a grief that goes deep and changes how everything feels.",
  four_of_swords: "Retreat, solitude, and watchful rest, a deep quiet in which something is slowly remade.",

  // Scorpio: Cups
  five_of_cups: "Loss and sorrow over an inheritance or hope that fell short, a grief that goes to the core, with something still left.",
  six_of_cups: "Memories, childhood, and nostalgia for the past, with old experiences that still shape the present, and a new acquaintance who feels deeply familiar.",
  seven_of_cups: "Imagination, daydreams, and many powerful wishes, with nothing solid yet and some pulls that run deeper than others.",

  // Sagittarius: Wands
  eight_of_wands: "Swiftness and messages arriving, with the force of long-gathered momentum toward a happy end.",
  nine_of_wands: "Strength and resilience under opposition, with a pause or delay, and deep reserves that keep standing firm.",
  ten_of_wands: "A heavy load of work and responsibility, with success that has a weight attached and a sense of being changed by carrying it.",

  // Capricorn: Pentacles
  two_of_pentacles: "Playfulness mixed with complications, messages to answer, and small troubles that touch something larger than they seem.",
  three_of_pentacles: "Skilled trade, recognition, and renown, with work of lasting weight and authority that outlasts those who did it.",
  four_of_pentacles: "Security, holding on to what is owned, and inheritance, with a need for control that goes deep.",

  // Aquarius: Swords
  five_of_swords: "A hollow win and a loss of standing with others, in a quarrel that is really about who holds power.",
  six_of_swords: "A way through hard times, a practical solution, and a passage away from something that cannot be gone back to.",
  seven_of_swords: "A scheme or attempt, hope mixed with uncertainty, and a risk of quarrel, with a quiet, hidden force behind the plan.",

  // Pisces: Cups
  eight_of_cups: "Moving on from a matter that now matters less than once thought, at some cost, toward something more true.",
  nine_of_cups: "Contentment and a wish fulfilled, a satisfaction with deep roots that lasts.",
  ten_of_cups: "Love, belonging, and a happy home, with the heart at rest and a joy that is full and lasting.",
};
