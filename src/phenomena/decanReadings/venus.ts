/**
 * Venus's reading for each of the 36 decan cards: the reply under a "Venus enters the Five of Swords." post (or
 * "slips back into", when Venus is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Venus is love, beauty, pleasure and what draws you in, so each line is about affection, taste
 * and what you value. Same voice as the others (spec §9.5); evocative is welcome. Venus stays in a decan about a week
 * (longer around a retrograde), so these never say "today".
 */
export const VENUS_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Desire looks toward the horizon. Notice what you're truly drawn to, and let that pull steer the plan.",
  three_of_wands: "The warmth you've put out into the world begins to return. Look to the far horizon for kind surprises.",
  four_of_wands: "Beauty comes home. Flowers on the table, friends in the doorway and a place that feels like yours are the whole point.",

  // Taurus: Pentacles
  five_of_pentacles: "Affection may feel scarce, though it isn't. Let yourself be cared for, and remember that warmth is still on offer.",
  six_of_pentacles: "Love is a fair exchange: give what you can, take what you need, and keep the scales gentle.",
  seven_of_pentacles: "Love grows at its own pace. Tend what you've planted with patience, and let it ripen before you pick it.",

  // Gemini: Swords
  eight_of_swords: "Tenderness feels tied up in thought. Loosen the knots one honest feeling at a time, and affection finds room again.",
  nine_of_swords: "Worry about love keeps you up past midnight. Be gentle with yourself; it looks different in the morning light.",
  ten_of_swords: "A love story reaches its final page. Let it close softly, keep what it gave you, and leave room for the next chapter.",

  // Cancer: Cups
  two_of_cups: "Two people choose each other, and both feel it. Tenderness runs in both directions and asks only to be received.",
  three_of_cups: "Joy is better shared. Dance, toast, and gather your favorite people; pleasure grows when it's passed around.",
  four_of_cups: "Pleasure feels a little stale, as if the cup has lost its taste. Look up; something lovely is being offered, if you'll take it.",

  // Leo: Wands
  five_of_wands: "Flirting, rivalry and friendly sparring crackle in the air. Play, tease and compete, and let the heat sharpen everyone's charm.",
  six_of_wands: "You're admired, and it shows. Wear it well, accept the compliments, and keep your warmth generous.",
  seven_of_wands: "You stand by what you love. Defend what's precious to you, and let the rest of the noise pass.",

  // Virgo: Pentacles
  eight_of_pentacles: "Beauty lives in the details. Patient hands, careful craft and a well-set table make love visible.",
  nine_of_pentacles: "You're lovely company for yourself. Enjoy fine things, your own good taste, and a solo evening that feels like a gift.",
  ten_of_pentacles: "Love settles in for the long haul. Home, family and a steady kind of affection are the heirloom you're building.",

  // Libra: Swords
  two_of_swords: "Two feelings pull in opposite directions. Be fair to both, and give yourself time to feel which one is truly yours.",
  three_of_swords: "A tender place is pressed. Let the tears come if they need to; heartache loosens as it's felt.",
  four_of_swords: "The heart asks for rest. Retreat somewhere soft and quiet, and let affection refill slowly.",

  // Scorpio: Cups
  five_of_cups: "You're mourning a love that has spilled. Cry if you need to, then notice the warmth still within reach.",
  six_of_cups: "A sweet memory of love comes back, bright as a song from childhood. Old friends and old fondness are near.",
  seven_of_cups: "So many lovely options, each one shimmering. Enjoy the daydream, then ask which one you'd actually wake up to.",

  // Sagittarius: Wands
  eight_of_wands: "Attraction moves fast. Send the message, make the plan, and follow the spark while it's bright.",
  nine_of_wands: "Your heart has been through a lot and is still standing. Guard it kindly, take one last brave step, and then rest.",
  ten_of_wands: "You're carrying more than your share for love's sake. Ask who else can hold some of it, and set a little down.",

  // Capricorn: Pentacles
  two_of_pentacles: "You balance love, work and play with a steady hand. Stay light, find the rhythm, and make room for pleasure.",
  three_of_pentacles: "Love is built together, board by board. Bring your skill, welcome theirs, and make something beautiful.",
  four_of_pentacles: "You hold your affections close. Protect what's dear to you, and let a little warmth out when the right person knocks.",

  // Aquarius: Swords
  five_of_swords: "A quarrel can end in a win that leaves the room cold. Choose the kinder victory, the one where everyone still wants to stay.",
  six_of_swords: "You're moving away from rough waters in love and toward calmer ones. Bring only what's tender with you.",
  seven_of_swords: "Charm finds a clever way around the obstacle. Delight and discretion are fine, as long as the affection is honest.",

  // Pisces: Cups
  eight_of_cups: "You walk away from a love, or a habit of loving, that no longer nourishes you. Leave with kindness; something truer is calling.",
  nine_of_cups: "A wish about love comes true, or close enough to taste. Savor it, say thank you, and let yourself be happy.",
  ten_of_cups: "Love lands where it belongs: a home, a table, a family chosen or born. Let yourself stay.",
};
