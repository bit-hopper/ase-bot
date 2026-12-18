/**
 * Venus's reading for each of the 36 decan cards: the reply under a "Venus enters the Five of Swords." post (or
 * "slips back into", when Venus is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Venus is love, beauty, pleasure and what draws you in, so each line is about affection, taste
 * and what you value. Same voice as the others (spec §9.5); evocative is welcome. Venus stays in a decan about a week
 * (longer around a retrograde), so these never say "today".
 */
export const VENUS_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Desire looks toward the horizon. A globe in one hand, and a pull toward what's truly wanted.",
  three_of_wands: "The warmth you've put out into the world begins to return. Ships on the horizon carry kind surprises.",
  four_of_wands: "Beauty comes home. Flowers in hand, friends crossing the bridge and a house that feels like yours are the whole point.",

  // Taurus: Pentacles
  five_of_pentacles: "Affection may feel scarce, though it isn't. A lit window glows in the snow, with warmth still on offer.",
  six_of_pentacles: "Love is a fair exchange. One hand gives, one receives, and the scales stay gently level.",
  seven_of_pentacles: "Love grows at its own pace. A slow ripening on the bush, and a gardener in no hurry to pick.",

  // Gemini: Swords
  eight_of_swords: "Tenderness feels tied up in thought. Blindfolded and bound, with affection waiting in the open space beyond the swords.",
  nine_of_swords: "Worry about love keeps you up past midnight. Sitting in the dark, and it looks different in the morning light.",
  ten_of_swords: "A love story reaches its final page, softly. What it gave you stays in hand, and dawn lights the edge of the sky.",

  // Cancer: Cups
  two_of_cups: "Two people choose each other, and both feel it. Tenderness runs in both directions and asks only to be received.",
  three_of_cups: "Joy is better shared. Cups lifted in a garden, and pleasure grows when it's passed around.",
  four_of_cups: "Pleasure feels a little stale, as if the cup has lost its taste. Something lovely is being offered from the clouds.",

  // Leo: Wands
  five_of_wands: "Flirting, rivalry and friendly sparring crackle in the air. Staves raised in play, and the heat sharpens everyone's charm.",
  six_of_wands: "You're admired, and it shows. Laurel on the staff, a crowd lining the road, and warmth to spare.",
  seven_of_wands: "You stand by what you love. High on the hill, holding what's precious while the noise passes below.",

  // Virgo: Pentacles
  eight_of_pentacles: "Beauty lives in the details. Patient hands bent over the bench and careful craft make love visible.",
  nine_of_pentacles: "You're lovely company for yourself. Rich robes among the grapevines, fine things, good taste, and a solo evening that feels like a gift.",
  ten_of_pentacles: "Love settles in for the long haul. Home, family and a steady kind of affection are the heirloom you're building.",

  // Libra: Swords
  two_of_swords: "Two feelings pull in opposite directions. Held level like crossed swords, while the heart takes its time to feel which is its own.",
  three_of_swords: "A tender place is pressed. A heart beneath the rain, and heartache loosens as it's felt.",
  four_of_swords: "The heart asks for rest. Somewhere soft and quiet, still as a carved knight, while affection refills slowly.",

  // Scorpio: Cups
  five_of_cups: "You're mourning a love that has spilled. Three cups on their sides, and two still standing and warm behind you.",
  six_of_cups: "A sweet memory of love comes back, bright as a song from childhood. Old friends and old fondness are near.",
  seven_of_cups: "So many lovely options, each one shimmering. A sky of cups, and only some of them real enough to wake up to.",

  // Sagittarius: Wands
  eight_of_wands: "Attraction moves fast. Wands in flight, and a spark that keeps pace with them.",
  nine_of_wands: "Your heart has been through a lot and is still standing. Bandaged and watchful behind its staves.",
  ten_of_wands: "You're carrying more than your share for love's sake. A great bundle of staves, and the village in sight.",

  // Capricorn: Pentacles
  two_of_pentacles: "You balance love, work and play with a steady hand. Light on your feet, with coins looping and a swell beneath.",
  three_of_pentacles: "Love is built together, stone by stone. One pair of hands at the bench, another handing over the plans.",
  four_of_pentacles: "You hold your affections close, like a coin pressed to the chest. A little warmth waits for the right knock.",

  // Aquarius: Swords
  five_of_swords: "A quarrel can end in a win that leaves the air cold. The field is kept, and two figures walk away.",
  six_of_swords: "You're moving away from rough waters in love and toward calmer ones. The boat carries only what's tender.",
  seven_of_swords: "Charm finds a clever way around the obstacle. Light-footed past a sleeping camp, with delight and discretion in step.",

  // Pisces: Cups
  eight_of_cups: "You walk away from a love, or a habit of loving, that no longer nourishes you. Past the stacked cups, toward something truer.",
  nine_of_cups: "A wish about love comes true, or close enough to taste. A full shelf of cups sits behind a contented smile.",
  ten_of_cups: "Love lands where it belongs. A home, a family chosen or born, and a rainbow overhead.",
};
