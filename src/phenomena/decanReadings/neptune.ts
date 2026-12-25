/**
 * Neptune's reading for each of the 36 decan cards: the reply under a "Neptune enters the Five of Swords." post (or
 * "slips back into", when Neptune is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Neptune is dreams, imagination, compassion, mist and the dissolving of edges, so each line is
 * about what a long tide of vision and blur looks like inside that card. Each line is the card's upright divinatory
 * meaning in Waite's *Pictorial Key* (not a description of the picture: no figures, objects or scenery), put in simple,
 * plain, gently poetic words: say the feeling outright, never a vague figure of speech.
 *
 * The lines are IMPERSONAL: they state the card's meaning as a theme and never address the reader ("you", "your"),
 * because a line that talks to one person reads as a prediction and often will not fit the reader. Voice is otherwise
 * the same as the Moon's, the Sun's, Mercury's, Venus's, Mars's, Jupiter's, Saturn's and Uranus's (spec §9.5): warm,
 * describes rather than instructs, no clinical, Victorian-moralizing or religious wording. Neptune takes about 4.5 years
 * on average to get through a decan, but retrograde loops split that up: a typical stay between posts is about 188 days
 * (about six months), and up to about 3.3 years at the 90th percentile. Every Neptune visit includes a retrograde, so
 * there is no separate retrograde figure. So these speak of a long tide or a drift, never of "today", a season, or a
 * count of years.
 */
export const NEPTUNE_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Planning that is half dream, possibilities too many and too blurry to choose between, and the courage to step beyond what is comfortable.",
  three_of_wands: "Established strength, an enterprise driven by a vision of what could be, and a capable ally whose help is given out of real compassion.",
  four_of_wands: "Harmony, a safe place to rest, and finished work enjoyed with a gentle, dreamlike contentment, and a belonging that feels more like a mood than a place.",

  // Taurus: Pentacles
  five_of_pentacles: "Want and money trouble, with the hurt of feeling left out, and a deep compassion for everyone else who is struggling.",
  six_of_pentacles: "Gifts and generosity, giving and receiving out of compassion more than calculation, and a present prosperity that is freely shared.",
  seven_of_pentacles: "Weighing what effort has earned, with business and barter mixed up with wishful thinking, and hopes that run ahead of the results.",

  // Gemini: Swords
  eight_of_swords: "Restriction, harsh criticism, and conflict, with a helpless, confused feeling and limits that are hard to see clearly or name.",
  nine_of_swords: "Worry and disappointment, a low stretch when fears feel as vivid as dreams and troubles seem larger than they are.",
  ten_of_swords: "Pain, tears, and deep sadness at an ending, with a numb, far-away feeling and compassion for everything that has been lost.",

  // Cancer: Cups
  two_of_cups: "Love, friendship, and a deep affinity, a union made of tenderness and imagination in which each sees more in the other than words can say.",
  three_of_cups: "Merriment and a matter concluded in plenty, a shared mood that carries everyone along and heals old hurts.",
  four_of_cups: "Weariness and boredom, a dreamy, absent mood, and an offer that goes overlooked.",

  // Leo: Wands
  five_of_wands: "Competition and striving on all sides, with everyone chasing a different dream and friction that is hard to make sense of.",
  six_of_wands: "Triumph and good news, a hope fulfilled, and a success that feels dreamlike and a little unreal.",
  seven_of_wands: "Courage and a stronger position, held in debate and competition by a vision that others cannot quite see.",

  // Virgo: Pentacles
  eight_of_pentacles: "Skilled work and craftsmanship in a preparing stage, with steady practice becoming an absorbed, almost dreamlike focus.",
  nine_of_pentacles: "Prudence, discernment, and a sense of safety and accomplishment, with a quiet, dreamy contentment in what has been achieved.",
  ten_of_pentacles: "Family, home, and lasting gain, with a legacy that carries the hopes and dreams of many generations.",

  // Libra: Swords
  two_of_swords: "A truce in careful balance, tender feelings held quietly, and nothing decided, with the answer felt more than reasoned.",
  three_of_swords: "Separation and absence, sorrow, and delay, with a grief that is wide and deep and holds compassion for all who have been hurt.",
  four_of_swords: "Retreat, solitude, and watchful rest, a long, dreamlike quiet in which strength is slowly restored.",

  // Scorpio: Cups
  five_of_cups: "Loss and sorrow over an inheritance or hope that fell short, a long, slow grief, with something still left to hold on to.",
  six_of_cups: "Memories, childhood, and nostalgia for the past, remembered warmly and softly, with a new acquaintance who feels oddly familiar.",
  seven_of_cups: "Imagination, daydreams, and many beautiful wishes, with nothing solid yet and the real hard to tell from the wished-for.",

  // Sagittarius: Wands
  eight_of_wands: "Swiftness and messages arriving, with a long tide of momentum toward a happy end that feels close.",
  nine_of_wands: "Strength and resilience under opposition, with a pause or delay, and a tired, half-dreaming steadiness that keeps going.",
  ten_of_wands: "A heavy load of work and responsibility, with success that has a weight attached, carried by a sense of purpose that is hard to name.",

  // Capricorn: Pentacles
  two_of_pentacles: "Playfulness mixed with complications, messages to answer, and an ebb and flow of small troubles that is hard to plan around.",
  three_of_pentacles: "Skilled trade, recognition, and renown, built from a shared vision that no one person could have held alone.",
  four_of_pentacles: "Security, holding on to what is owned, and inheritance, with a firm sense of certainty in the middle of much that is unclear.",

  // Aquarius: Swords
  five_of_swords: "A hollow win and a loss of standing with others, in a quarrel that is half imagined, where who won and who lost is hard to recall.",
  six_of_swords: "A way through hard times, a practical solution, and a quiet passage toward calmer days, guided by hope more than by plans.",
  seven_of_swords: "A scheme or attempt, hope mixed with uncertainty, and a risk of quarrel, with plans that are vague and part wishful thinking.",

  // Pisces: Cups
  eight_of_cups: "Moving on from a matter that now matters less than once thought, drawn by a quiet, wordless pull toward something more.",
  nine_of_cups: "Contentment and a wish fulfilled, with a slow, full, warm satisfaction.",
  ten_of_cups: "Love, belonging, and a happy home, with the heart at rest and a love that reaches well beyond the family.",
};
