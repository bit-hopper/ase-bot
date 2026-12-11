/**
 * "Hot sauce" directives — a second whimsy register layered on top of WHIMSY_POOL_A/B (see
 * spec §9.7's "Hot-sauce register"). Same shape as every other directive (one lowercase-first
 * fragment, no trailing terminal punctuation — composeWhimsyPost.ts appends it, and sign is
 * chosen independently), but the voice is a guardian goddess who just had two margaritas and has
 * absolutely no patience left: protective, impatient, a little cosmic menace.
 *
 * Voice rules (on top of §9.7's boundary list, which all of these also satisfy):
 * - The menace is aimed at nuisances in general — drama, red flags, bad meetings — never at the
 *   reader, never at an identifiable person, and never wishing real harm on anyone. Teasing, not
 *   cruelty; she is on the reader's side.
 * - Spicy, not edgy: no profanity, nothing sexual, no instructions to drink or do anything
 *   physically risky. The margaritas are implied, not prescribed.
 * - Entries without internal terminal punctuation also render in directive-first form
 *   ("Protect your peace like it's the last chicken wing, Libra."); entries with a "." in them
 *   always render sign-first (see isSimpleDirective in composeWhimsyPost.ts).
 * - Never combined with a Pool B punchline — each is already a complete bit.
 */
export const WHIMSY_HOT_SAUCE_POOL: readonly string[] = [
  "protect your peace like it's the last chicken wing",
  "guard your time like the guac costs extra",
  "treat your calendar like a velvet rope",
  "decline the meeting that could have been an email",
  "leave the group chat. I'll hold the door",
  "say no with your whole chest and skip the follow-up paragraph",
  "let it be a no. No footnotes",
  "delete the draft. I'm standing right behind you",
  "put the phone down. I said what I said",
  "unclench. I'm handling it, and I'm out of patience",
  "stand up straighter. The universe is taking notes",
  "cancel the plan that makes you sigh",
  "stop explaining yourself to people who already decided",
  "take the compliment and do not hand it back",
  "that red flag has nice hair. Still a red flag",
  "go to bed. I will not ask twice",
  "eat an actual meal. I'm not in the mood to repeat myself",
  "unfollow with love and zero ceremony",
  "be unavailable for nonsense today",
  "you've been polite long enough",
  "be gloriously hard to talk into things",
  "reply when it suits you. That's the whole etiquette",
  "let them wonder",
  "lock the door on the audacity",
  "karma's on her way. Bring snacks",
  "the universe is handling someone else's attitude today. You're off duty",
  "you owe the group chat nothing",
  "salt the rim, set the boundary",
  "sit with the people who'd save you the good seat",
  "walk out like you have somewhere better to be. You do",
  'wear the outfit that says "try me" and means "please don\'t"',
  "let it come back on its own, preferably with an apology",
  "stop auditioning for a role in someone's mess",
  "bless them and mute them",
  "tell the intrusive thought it's not on the list",
  "close one tab, one chapter, and one conversation you hated",
  "you can hold a grudge and a good mood. Multitask",
  "decline the invitation to their meltdown",
  "make them earn the second chance",
  "cancel with confidence",
  "keep the receipts and lose the guilt",
  "stay out of it. The stars will handle the pettiness",
  "rest like it's your job and the boss is terrifying",
  "today's forecast is zero tolerance with scattered snacks",
  "charge your phone and your patience. Both are low",
  "shut one door gently and the other one with feeling",
  "water your own garden and ignore the weeds with opinions",
  "be the reason the drama gets bored and leaves",
  "I've seen the group chat. Your silence is correct",
  "no is a full sentence and I'm the one who wrote it",
  "mind your business with elegance",
];
