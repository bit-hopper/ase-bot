/**
 * Neptune's reading for each of the 36 decan cards: the reply under a "Neptune enters the Five of Swords." post (or
 * "slips back into", when Neptune is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Neptune is dreams, imagination, compassion, mist and the dissolving of edges, so each line is
 * about what a long tide of vision and blur looks like inside that card. Same voice as the others (spec §9.5):
 * evocative, and it describes rather than instructs or predicts. Neptune stays in a decan about four and a half years,
 * long enough to feel like a tide rather than an event, so these speak of a long tide or a drift and carry no sense of
 * "today", a season, or a count of years.
 */
export const NEPTUNE_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "The globe in your hand glows like a lantern in mist. The horizon is more dream than coastline, and the plan is still half imagined.",
  three_of_wands: "Ships are out in the haze, and the shore is hard to tell from the sky. The watchers see what their longing paints on the water.",
  four_of_wands: "The strung leaves blur into a shimmer, and the celebration feels half dream. Belonging here is more feeling than address, a home built of shared longing.",

  // Taurus: Pentacles
  five_of_pentacles: "Snow, and a lit window that seems to float. Need and hope blur together, and what counts as shelter shifts like breath on a pane.",
  six_of_pentacles: "Coins pass from hand to hand like tide through sand. Giving here is more compassion than arithmetic, and the scales blur at the edges.",
  seven_of_pentacles: "The harvest is a long-held vision, still half in the mist. The gardener leans on the hoe and dreams the field a little ahead of what has grown.",

  // Gemini: Swords
  eight_of_swords: "The bindings are made of fog, and the blindfold is a veil. The walls dissolve wherever you reach them, and the way is found by feeling.",
  nine_of_swords: "Night thoughts swell and drift like water in the dark. Dreams and worries share a pillow, and it's hard to say which came first.",
  ten_of_swords: "The old story lies down, and a tide-line of mist covers the ground. What was solid becomes shoreline, and the horizon is soft and silvery.",

  // Cancer: Cups
  two_of_cups: "Two cups held out across a shimmer. The bond is made of tenderness and imagination, two people who see more in each other than they can name.",
  three_of_cups: "A circle of dancers swaying like seaweed. The shared mood carries everyone, and joy passes through the group like music through water.",
  four_of_cups: "A cup drifts in from the clouds, and the dreamer barely stirs. Fantasy and weariness blur together beneath the tree.",

  // Leo: Wands
  five_of_wands: "A crowd of staves in a haze, each aimed at a private vision. The contest is hard to follow, because every contender is fighting for a different dream.",
  six_of_wands: "The parade glows with a golden, distant shine. Glory looks a little like a mirage, bright from far away and softer the closer it gets.",
  seven_of_wands: "A lone figure on the hill holds a vision others can't quite see. The staves below look like waves, and the footing is conviction.",

  // Virgo: Pentacles
  eight_of_pentacles: "The craft becomes a kind of trance. Hammer and coin fall into a rhythm that carries the maker somewhere deeper than the work itself.",
  nine_of_pentacles: "A garden in a gentle haze, rich and dreamlike. Solitude here feels like a long exhale, and the vines seem to hum.",
  ten_of_pentacles: "A family estate like an old story half remembered. The generations blur together, and the house holds more dreams than anyone has told.",

  // Libra: Swords
  two_of_swords: "Blades crossed and eyes closed, listening to the tide inside. The scales hang in fog, and what's known comes from feeling rather than sight.",
  three_of_swords: "A heart pierced under a sky of weeping cloud. The grief is wide and tidal, and it carries compassion for everything that has ever hurt.",
  four_of_swords: "A long dream on a stone bed. The carved knight rests under colored light, and sleep stretches out like a calm sea.",

  // Scorpio: Cups
  five_of_cups: "Spilled cups, and a river that carries the loss out to sea. Grief here is oceanic, and the far shore dissolves into mist.",
  six_of_cups: "Childhood shines like something seen underwater. Memory glows, softened and golden, and the old garden is part dream.",
  seven_of_cups: "Seven cups, seven visions in the clouds, each more beautiful than the last. What's real and what's wished for share one horizon.",

  // Sagittarius: Wands
  eight_of_wands: "The wands fly through a pale sky like birds migrating by instinct. A long tide of motion carries everything toward a place felt more than seen.",
  nine_of_wands: "A watcher in a mist of tiredness, bandaged and half dreaming. The staves look like a fence, or a forest, or a tide, depending on the light.",
  ten_of_wands: "A heavy bundle carried through a haze. The village ahead shimmers, and the carrying is held up by a sense of purpose that's hard to name.",

  // Capricorn: Pentacles
  two_of_pentacles: "The coins rock like boats on a swell. The balance is sea-rhythm more than arithmetic, and the waves behind the juggler are huge and calm.",
  three_of_pentacles: "A hall rises from a shared vision. The builders hold a picture in common that none could draw alone, and the arch follows that dream.",
  four_of_pentacles: "A coin held close against the chest, with the town glowing faint behind. The figure is a small lit circle of certainty in a very large dusk.",

  // Aquarius: Swords
  five_of_swords: "The quarrel is half imagined, and so is the victory. Swords gleam in the mist, and who won and who lost is hard to recall.",
  six_of_swords: "A boat glides across still water, mist rising on all sides. The far shore is more a feeling than a place, and the passengers are quiet.",
  seven_of_swords: "A plan made of smoke and shadow. The swords go under the arm, and the camp looks like a painting in the dusk.",

  // Pisces: Cups
  eight_of_cups: "The walk away from the cups follows the water toward the hills. The moon hangs above them like a lantern, and the call is soft, certain and wordless.",
  nine_of_cups: "A wish granted in a dream-soft light. Contentment arrives like warm water, slow and total.",
  ten_of_cups: "A rainbow over a home in soft light. The love at the door reaches past the family, toward everyone the long road has touched.",
};
