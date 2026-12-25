/**
 * Mars's reading for each of the 36 decan cards: the reply under a "Mars enters the Five of Swords." post (or
 * "slips back into", when Mars is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Mars is drive, desire, courage and where energy gets pushed forward, so each line is about
 * energy and will. Each line is the card's upright divinatory meaning in Waite's *Pictorial Key* (not a description
 * of the picture: no figures, objects or scenery), put in simple, plain, gently poetic words: say the feeling
 * outright, never a vague figure of speech.
 *
 * The lines are IMPERSONAL: they state the card's meaning as a theme and never address the reader ("you", "your"),
 * because a line that talks to one person reads as a prediction and often will not fit the reader. Voice is otherwise
 * the same as the Moon's, the Sun's, Mercury's and Venus's (spec §9.5): warm, describes rather than instructs, no
 * clinical, Victorian-moralizing or religious wording. Mars takes about 19 days on average to get through a decan, but
 * retrograde loops split that up: a typical stay between posts is about two weeks (13 to 17 days), and about six weeks,
 * up to about three months, when a retrograde passes through. So these never say "today".
 */
export const MARS_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Drive aimed at the future, big plans taking shape, and the courage to push past the comfortable.",
  three_of_wands: "Established strength behind a venture in motion, energy put to work, and a capable ally adding force.",
  four_of_wands: "Hard effort finished and enjoyed, harmony all around, and energy free to rest in a safe place.",

  // Taurus: Pentacles
  five_of_pentacles: "Hard times and going without, energy running low, and the hurt of being left out.",
  six_of_pentacles: "Generous use of strength and resources, help given and received, and the satisfaction of a fair exchange.",
  seven_of_pentacles: "Stopping to weigh what hard work has earned, with mixed feelings about the result and uncertainty about what comes next.",

  // Gemini: Swords
  eight_of_swords: "Restriction, harsh criticism, and conflict, with a surge of drive that has nowhere to go.",
  nine_of_swords: "Worry and disappointment, restless energy turned inward, and a low stretch that feels heavy.",
  ten_of_swords: "Pain, tears, and deep sadness as a long struggle comes to an end, with little fight left.",

  // Cancer: Cups
  two_of_cups: "Love, friendship, and a strong affinity, with passion and partnership pulling in the same direction.",
  three_of_cups: "Celebration, merriment and plenty, a hard matter concluded well, and energy renewed through healing.",
  four_of_cups: "Weariness and boredom, little appetite for action, and a good opportunity going unnoticed.",

  // Leo: Wands
  five_of_wands: "Competition and striving on all sides, drive sharpened by rivals, and friction that gives more energy than it takes.",
  six_of_wands: "A hard push rewarded with triumph, good news arriving, and the pride of a hope fulfilled.",
  seven_of_wands: "Fighting spirit, the courage to hold the stronger position, and a determined will to win a contest or argument.",

  // Virgo: Pentacles
  eight_of_pentacles: "Focused, repeated effort, skill sharpened through steady practice, and a willingness to stay in the preparing stage.",
  nine_of_pentacles: "Prudence, self-reliance, and the calm confidence of a lot achieved through hard work.",
  ten_of_pentacles: "Effort turned into something lasting, with family, home, and a legacy to hand down.",

  // Libra: Swords
  two_of_swords: "A truce, drive held in careful balance, and a choice postponed, with nothing decided yet.",
  three_of_swords: "A painful break or separation, with sorrow and delay draining the urge to push on.",
  four_of_swords: "Retreat from the struggle, time alone, and watchful rest while strength builds back.",

  // Scorpio: Cups
  five_of_cups: "Regret over what was lost, energy caught up in what is gone, and a result short of what was hoped, with something still left.",
  six_of_cups: "Memories of earlier days, nostalgia for childhood, and a return of old, youthful energy.",
  seven_of_cups: "Imagination, daydreams, and many tempting goals, with drive pulled several ways and nothing solid yet.",

  // Sagittarius: Wands
  eight_of_wands: "Swift, decisive action, quick messages, and all the energy pointing one way, with a happy end within reach.",
  nine_of_wands: "Strength held up under opposition, the toughness to keep going when worn down, and a pause or delay that tests endurance.",
  ten_of_wands: "Too much taken on at once, a heavy load of work and responsibility, and success that costs a lot of energy to carry.",

  // Capricorn: Pentacles
  two_of_pentacles: "Lively, playful energy, quick changes of plan, and messages to answer, with small troubles and complications mixed in.",
  three_of_pentacles: "Skill and effort working together, hard-won recognition, and a reputation built on solid results.",
  four_of_pentacles: "A firm hold on what is owned, a protective drive to keep it safe, and the security of having something to defend.",

  // Aquarius: Swords
  five_of_swords: "Winning at any cost, loss of standing with others, and a victory that feels more like a defeat.",
  six_of_swords: "A practical way through the struggle, steady progress away from trouble, and the relief of leaving the worst behind.",
  seven_of_swords: "A daring scheme, an attempt made on hope and nerve, and a risk of quarrel.",

  // Pisces: Cups
  eight_of_cups: "Moving on from a pursuit that no longer feels worth the effort, because it matters less than it once did.",
  nine_of_cups: "Contentment, a wish fulfilled, and the ease of having nothing left to prove.",
  ten_of_cups: "Love, belonging, and the peace of home, where even a restless drive can rest.",
};
