/**
 * The Moon's reading for each of the 36 decan cards: the reply under a "The Moon enters the Five of Swords." post.
 * Keyed by `DecanEntry.cardKey`. The Moon is feeling, instinct and what you need to feel safe, so each line is about
 * the mood the card sets. Each line is the card's upright divinatory meaning in Waite's *Pictorial Key* (not a
 * description of the picture: no figures, objects or scenery), put as a mood in simple, plain, gently poetic words:
 * say the feeling outright, never a vague figure of speech ("a quiet ache", "everything feels colder").
 *
 * The lines are IMPERSONAL: they state the mood as a theme and never address the reader ("you", "your"), because a
 * line that talks to one person reads as a prediction and often will not fit the reader. Voice is otherwise the same
 * as the card glosses (spec §9.5): warm, never coaching, never fatalistic, no clinical, Victorian-moralizing or
 * religious wording. The Moon stays in a decan for about 18 hours, so these may say "today", never "this week".
 */
export const MOON_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "A mixed mood: having so much and still wanting more, with gladness and a little sadness side by side today.",
  three_of_wands: "A hopeful, steady mood: what was started is growing, and someone capable is ready to help.",
  four_of_wands: "A warm, peaceful mood: things in harmony, and finished work that feels good to look back on.",

  // Taurus: Pentacles
  five_of_pentacles: "A mood weighed down by worry about money and security, and the loneliness of feeling left out when times are hard.",
  six_of_pentacles: "A generous mood: kind gestures and gifts come easily today, and receiving feels as good as giving.",
  seven_of_pentacles: "A thoughtful mood: looking at what the work has earned so far, and wondering if it is enough yet.",

  // Gemini: Swords
  eight_of_swords: "A boxed-in, frustrated mood: criticism and limits feel bigger than they are, and the way out is hard to see.",
  nine_of_swords: "A worried, low mood: disappointment feels heaviest when things go quiet, and small fears seem bigger than they are.",
  ten_of_swords: "A painful, tearful mood: something has come to an end, and the feeling is of being worn out and very sad.",

  // Cancer: Cups
  two_of_cups: "A warm, loving mood: feeling close to someone, with affection and friendship coming easily today.",
  three_of_cups: "A joyful, celebrating mood: something has ended well, with laughter, relief and healing all around.",
  four_of_cups: "A tired, bored mood: nothing seems interesting, even when something good is being offered.",

  // Leo: Wands
  five_of_wands: "A lively, competitive mood: everyone pushing to get ahead, with clashes that feel more like energy than anger.",
  six_of_wands: "A proud, happy mood: good news close by, and a hope carried for a long time feeling answered.",
  seven_of_wands: "A brave, determined mood: the courage to hold a position and speak up for it, backed by a feeling of strength.",

  // Virgo: Pentacles
  eight_of_pentacles: "A calm, focused mood: careful work feels good today, and getting a little better at it brings simple joy.",
  nine_of_pentacles: "A confident, comfortable mood: feeling safe in what has been earned, with trust in good judgment.",
  ten_of_pentacles: "A mood of family and home: belonging feels safe, and what is shared feels built to last.",

  // Libra: Swords
  two_of_swords: "A careful, balanced mood: tender and guarded at once, with nothing needing to be decided yet.",
  three_of_swords: "A sad, longing mood: distance, absence or a falling out hurts, and what is gone is missed.",
  four_of_swords: "A mood for rest and time alone: stepping back from the noise feels good, and stillness gives strength back.",

  // Scorpio: Cups
  five_of_cups: "A sad mood over what was lost: something is gone, but something is still here, even if it is not what was hoped for.",
  six_of_cups: "A remembering mood: memories of childhood and earlier days return, and old happiness feels close again.",
  seven_of_cups: "A dreamy mood full of wishes: many things look wonderful, but none of them feels real yet.",

  // Sagittarius: Wands
  eight_of_wands: "A fast, hopeful mood: news comes quickly, plans move fast, and the outlook is bright about where it all leads.",
  nine_of_wands: "A tired but strong mood: feeling guarded today, and a pause that shows more strength is left than expected.",
  ten_of_wands: "A heavy mood: a lot is being carried, and even good news feels like one more thing to look after.",

  // Capricorn: Pentacles
  two_of_pentacles: "A playful, busy mood: messages arrive and small problems pop up, but the day still feels light.",
  three_of_pentacles: "A proud, capable mood: skill gets noticed, and effort earns the respect it deserves.",
  four_of_pentacles: "A guarded, protective mood: holding tight to what has been earned or passed down, with security mattering more than taking a chance.",

  // Aquarius: Swords
  five_of_swords: "A win that feels empty: coming out ahead but losing something on the way, with pride and regret side by side.",
  six_of_swords: "A mood that lifts on moving away from trouble: a way forward appears, and it feels practical and possible.",
  seven_of_swords: "A clever, hopeful mood: a plan in hand and a wish for it to work, with no certainty yet and a restless edge.",

  // Pisces: Cups
  eight_of_cups: "A mood of moving on: something that once mattered feels smaller now, and leaving it behind feels right.",
  nine_of_cups: "A happy, satisfied mood: contentment comes easily, and the feeling is of having what was wished for.",
  ten_of_cups: "A mood of deep peace: love, friendship and home filling the heart, with a feeling of belonging.",
};
