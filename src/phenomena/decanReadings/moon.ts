/**
 * The Moon's reading for each of the 36 decan cards: the reply under a "The Moon enters the Five of Swords." post.
 * Keyed by `DecanEntry.cardKey`. The Moon is feeling, instinct and what you need to feel safe, so each line is about
 * the mood the card sets. Each line is the card's upright divinatory meaning in Waite's *Pictorial Key* (not a
 * description of the picture: no figures, objects or scenery), put as a mood in simple, plain, gently poetic words:
 * say the feeling outright, never a vague figure of speech ("a quiet ache", "everything feels colder"). Voice is the
 * same as the card glosses (spec §9.5): warm, present tense, framed toward agency, never fatalistic, no clinical,
 * Victorian-moralizing or religious wording. The Moon stays in a decan for about 18 hours, so these may say "today",
 * never "this week".
 */
export const MOON_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "You have so much, and still part of you wants more. Today gladness and a little sadness sit side by side.",
  three_of_wands: "A hopeful, steady mood. What you started is growing, and someone capable is ready to help you with it.",
  four_of_wands: "A warm, peaceful mood. Things feel in harmony, and the work you've done feels finished and good.",

  // Taurus: Pentacles
  five_of_pentacles: "Worry about money and security weighs on the mood. Hard times can leave you feeling alone and left out.",
  six_of_pentacles: "A generous mood. Kind gestures and gifts come easily today, and receiving feels as good as giving.",
  seven_of_pentacles: "A thoughtful mood. You look at what your work has earned so far, and wonder if it is enough yet.",

  // Gemini: Swords
  eight_of_swords: "A boxed-in, frustrated mood. Criticism and limits feel bigger than they are, and the way out is hard to see.",
  nine_of_swords: "A worried, low mood. Disappointment feels heaviest when things go quiet, and small fears seem bigger than they are.",
  ten_of_swords: "A painful, tearful mood. Something has come to an end, and you feel worn out and very sad.",

  // Cancer: Cups
  two_of_cups: "A warm, loving mood. You feel close to someone, and affection and friendship come easily today.",
  three_of_cups: "A joyful, celebrating mood. Something has ended well, and there is laughter, relief and healing in the air.",
  four_of_cups: "A tired, bored mood. Nothing seems interesting, even when something good is being offered.",

  // Leo: Wands
  five_of_wands: "A lively, competitive mood. Everyone is pushing to get ahead, and the clashes feel more like energy than anger.",
  six_of_wands: "A proud, happy mood. Good news is near, and a hope you carried for a long time feels answered.",
  seven_of_wands: "A brave, determined mood. You feel sure of where you stand and ready to speak up for it.",

  // Virgo: Pentacles
  eight_of_pentacles: "A calm, focused mood. Careful work feels good today, and getting a little better at it brings simple joy.",
  nine_of_pentacles: "A confident, comfortable mood. You feel safe in what you have earned, and you trust your own judgment.",
  ten_of_pentacles: "Your thoughts turn to family and home. Belonging feels safe, and what you share feels built to last.",

  // Libra: Swords
  two_of_swords: "A careful, balanced mood. You feel both tender and guarded, and nothing needs to be decided yet.",
  three_of_swords: "A sad, longing mood. Distance, absence or a falling out hurts, and you miss what is gone.",
  four_of_swords: "A mood for rest and time alone. Stepping back from the noise feels good, and stillness gives your strength back.",

  // Scorpio: Cups
  five_of_cups: "A sad mood over what was lost. Something is gone, but something is still here, even if it isn't what you hoped for.",
  six_of_cups: "A remembering mood. Memories of childhood and earlier days come back, and old happiness feels close again.",
  seven_of_cups: "A dreamy mood full of wishes. Many things look wonderful, but none of them feels real yet.",

  // Sagittarius: Wands
  eight_of_wands: "Everything speeds up. News comes quickly, plans move fast, and the mood is hopeful about where it all leads.",
  nine_of_wands: "Tired, but still strong. You feel guarded today, and a pause shows you have more strength left than you thought.",
  ten_of_wands: "A heavy mood. You are carrying a lot, and even good news feels like one more thing to look after.",

  // Capricorn: Pentacles
  two_of_pentacles: "A playful, busy mood. Messages arrive and small problems pop up, but the day still feels light.",
  three_of_pentacles: "A proud, capable mood. Your skill is noticed, and your effort earns the respect it deserves.",
  four_of_pentacles: "A guarded, protective mood. You hold tight to what is yours, and feeling secure matters more than taking a chance.",

  // Aquarius: Swords
  five_of_swords: "A win that feels empty. You came out ahead, but something was lost on the way, and pride and regret sit side by side.",
  six_of_swords: "The mood lifts as you move away from trouble. A way forward appears, and it feels practical and possible.",
  seven_of_swords: "A clever, hopeful mood. You have a plan and want it to work, but you can't be sure yet, and that keeps you restless.",

  // Pisces: Cups
  eight_of_cups: "A mood of moving on. Something that once mattered feels smaller now, and you are ready to leave it behind.",
  nine_of_cups: "A happy, satisfied mood. Contentment comes easily, and you feel you have what you wished for.",
  ten_of_cups: "A mood of deep peace. Love, friendship and home fill your heart, and you feel you belong.",
};
