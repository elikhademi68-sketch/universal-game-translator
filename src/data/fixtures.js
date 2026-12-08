/**
 * Local demo fixtures for the AI intelligence tools.
 *
 * Every fixture is clearly labelled as demo content both here and in the UI: no AI
 * backend, game API or community service is connected, so nothing below is live
 * game data.
 */

export const FIXTURE_NOTICE =
  'Demo fixture — copied from local static data. No AI backend or game integration is connected.';

export const SCAN_RESULT = {
  objects: [
    { name: 'Iron chest', note: 'Unopened (demo)' },
    { name: 'Wooden bridge', note: 'Damaged, load-bearing (demo)' },
    { name: 'Torch sconce', note: 'Interactive (demo)' }
  ],
  text: ['"EASTERN GATE"', '"RESTRICTED — CONVOY ONLY"'],
  symbols: ['Crossed-swords signpost', 'Guild crest (unidentified)'],
  location: 'Eastern approach road, outside the city wall (demo estimate)',
  suggestions: [
    'Loot the iron chest before crossing the bridge.',
    'Light the torch sconce to open the gate mechanism.'
  ]
};

export const QUEST = {
  title: 'The Convoy at Dawn',
  description:
    'Mira asks you to catch the convoy that left before sunrise and recover the ledgers it carried.',
  objectives: [
    { id: 'q1', text: 'Speak with Mira at the eastern gate', done: true },
    { id: 'q2', text: 'Search the abandoned convoy carts', done: true },
    { id: 'q3', text: 'Find the ledger in the toll house', done: false },
    { id: 'q4', text: 'Return to Mira before the second bell', done: false }
  ],
  requiredItems: ['Gate pass', 'Lantern oil'],
  locations: ['Eastern gate', 'Toll house', 'Old road'],
  failureConditions: [
    'The second bell rings before the ledger is found.',
    'Guards at the gate become hostile.'
  ],
  suggestedNext: 'Enter the toll house through the side door to avoid the patrol.'
};

export const ENEMY = {
  name: 'Vetra the Ash-Bound',
  type: 'Humanoid boss (two phases)',
  weaknesses: ['Fire damage', 'Back attacks during the second phase'],
  resistances: ['Poison', 'Bleed in phase one'],
  attackPatterns: [
    'Three-hit sweeping combo, then a short recovery.',
    'Ground slam every ~20 seconds; roll away from the impact ring.',
    'Phase two: teleport behind the player once per combo.'
  ],
  recommendedEquipment: ['Flame oil', 'Light shield', 'Blinding bomb'],
  strategy:
    'Bait the sweeping combo, punish during the recovery window, and save bombs for the phase change.',
  confidence: 'Low',
  source: 'Demo fixture — written from reference notes, not read from the game.'
};

export const BUILD = {
  current: {
    name: 'Current build: fast melee',
    skills: ['Light attacks IV', 'Parry II', 'Dodge III'],
    weapons: ['Steel sword (fast)', 'Short bow'],
    equipment: ['Light armour set', 'Stamina charm'],
    abilities: ['Second wind', 'Quick swap']
  },
  recommended: {
    name: 'Recommended: fire melee hybrid',
    skills: ['Light attacks IV', 'Fire sign III', 'Parry II'],
    weapons: ['Steel sword (fast)', 'Fire staff'],
    equipment: ['Medium armour set', 'Fire resistance charm'],
    abilities: ['Second wind', 'Flame burst']
  },
  comparison: [
    'Swaps two dodge points into the fire sign: lower mobility, ~30% more damage against the boss.',
    'Medium armour raises fire resistance but slows stamina recovery.'
  ],
  explanation:
    'The boss resists bleed and poison in phase one, so fire damage is the only reliable route. Demo reasoning, not a live calculation.'
};

export const CHOICES = {
  originalDialogue: 'Mira: "Hand me the ledger, or hand me your sword. Choose."',
  choices: [
    {
      id: 'c1',
      text: 'Hand her the ledger.',
      consequences: ['Mira trusts you (+1 relationship).', 'The quest completes without a fight.'],
      relationshipEffect: 'Mira: warmer, more willing to share information.',
      questEffect: 'Quest closes; the toll house stays locked.',
      confidence: 'Confirmed by dialogue options'
    },
    {
      id: 'c2',
      text: 'Refuse and keep the ledger.',
      consequences: ['Mira becomes hostile.', 'The gate guards turn hostile later.'],
      relationshipEffect: 'Mira: hostile, no further quests from her line.',
      questEffect: 'Quest continues with an alternate objective.',
      confidence: 'Predicted from reference notes'
    },
    {
      id: 'c3',
      text: 'Ask who sent the convoy.',
      consequences: ['Unlocks a dialogue branch.', 'Delays the choice.'],
      relationshipEffect: 'Mira: neutral, reveals a name.',
      questEffect: 'Adds a clue to the continuity log.',
      confidence: 'Predicted — outcome not verified'
    }
  ],
  visibleAt: { mild: ['c1', 'c2'], strict: ['c1'], none: ['c1', 'c2', 'c3'] }
};

export const EXPLORATION = {
  knownLocations: ['Eastern gate', 'Old road', 'Toll house'],
  hiddenLocations: ['Flooded cellar under the toll house'],
  possibleSecrets: [
    'A locked strongbox behind the toll house stairs.',
    'A shortcut over the wall west of the gate.'
  ],
  collectibles: ['Guild ledger (quest item)', 'Ash-covered signet ring'],
  suggestions: [
    'Walk the wall line west to spot the shortcut before entering the gate.',
    'Check the cellar after the quest ends; the door is locked while guards are alert.'
  ],
  confidence: 'Unverified demo estimate — no map data was read from the game.'
};

export const ACHIEVEMENTS = [
  { id: 'a1', title: 'Second Bell', state: 'Available', hint: 'Finish a quest before the bell rings.' },
  { id: 'a2', title: 'Quiet Entry', state: 'Completed', hint: 'Entered the city without a fight.' },
  { id: 'a3', title: 'Ash and Iron', state: 'Missable', hint: 'Defeat the boss without fire damage.' },
  { id: 'a4', title: 'Hidden: The Long Way', state: 'Hidden', hint: 'Hidden achievement — no description available.' }
];

export const COOP = {
  mode: 'Online co-op (3 players)',
  members: [
    { id: 'm1', name: 'Player one (you)', role: 'DPS', language: 'en' },
    { id: 'm2', name: 'Guest two', role: 'Support', language: 'fa' },
    { id: 'm3', name: 'Guest three', role: 'Scout', language: 'en' }
  ],
  objective: 'Hold the eastern gate while the convoy wagons are searched.',
  recommendations: [
    'Put support on the gate lever; it cannot be interrupted while a tank holds aggro.',
    'Scout should call the patrol timer every minute.'
  ]
};

export const CONTINUITY = {
  lastPlayed: 'Local demo session — recorded by this app, not read from a save file.',
  lastLocation: 'Eastern gate, outside the city wall (recorded by this app)',
  completedQuests: ['Speak with Mira at the eastern gate', 'Search the abandoned convoy carts'],
  activeQuests: ['The Convoy at Dawn — find the ledger in the toll house'],
  importantDialogue: ['Mira: "The guards there still answer to me."'],
  decisions: ['Refused to carry the guild seal.'],
  characters: ['Mira — ally of convenience', 'Kael — travelling companion', 'Vetra — Ash-Bound, hostile'],
  items: ['Gate pass', 'Lantern oil', 'Guild seal (left behind)'],
  clues: ['The convoy was repainted before it left the city.'],
  summaries: ['Session 2: searched the convoy carts and questioned a gate guard.']
};

export const KNOWLEDGE = [
  {
    id: 'k1',
    title: 'The Convoy at Dawn',
    category: 'Missions',
    version: 'Base game',
    body: 'A side quest that starts at the eastern gate once the player has the gate pass.',
    confidence: 'Reference note (demo)'
  },
  {
    id: 'k2',
    title: 'Mira',
    category: 'Characters',
    version: 'Base game',
    body: 'Gate captain. Not a romance option. Supplies gate quests until the toll house is cleared.',
    confidence: 'Reference note (demo)'
  },
  {
    id: 'k3',
    title: 'Vetra the Ash-Bound',
    category: 'Bosses',
    version: 'Base game',
    body: 'Two-phase boss. Fire damage is effective; poison and bleed are resisted in phase one.',
    confidence: 'Reference note (demo)'
  },
  {
    id: 'k4',
    title: 'Eastern Gate',
    category: 'Locations',
    version: 'Base game',
    body: 'Main entrance to the city. Hostile if the player refuses to hand over the ledger.',
    confidence: 'Reference note (demo)'
  },
  {
    id: 'k5',
    title: 'Flame oil',
    category: 'Items',
    version: '2.2 and later',
    body: 'Coating that adds fire damage for 60 seconds. Recipe changes in the 2.2 update.',
    confidence: 'Version-specific reference note (demo)'
  },
  {
    id: 'k6',
    title: 'Stamina economy',
    category: 'Mechanics',
    version: 'Base game',
    body: 'Rolling costs 25% stamina; parrying costs nothing on a perfect block.',
    confidence: 'Reference note (demo)'
  }
];

export const LEARN_ENTRIES = [
  { term: 'convoy', translation: 'کاروان', note: 'Demo vocabulary entry.' },
  { term: 'gate pass', translation: 'گذرنامهٔ دروازه', note: 'Demo vocabulary entry.' },
  { term: 'ledger', translation: 'دفتر حساب', note: 'Demo vocabulary entry.' }
];

export const COMMUNITY_ENTRIES = [
  { id: 'cm1', text: 'In Persian, "gate captain" is usually rendered as سروان دروازه.', votes: 12 },
  { id: 'cm2', text: 'Keep "Vetra" untranslated; the Persian community keeps the original name.', votes: 9 },
  { id: 'cm3', text: 'Secondary: Mistranslation of "second bell" as "second bell tower".', votes: 4 }
];

export const CHARACTER_VOICES = [
  { character: 'Mira', original: 'Original voice track (not captured)', generated: 'voice-young-f', emotion: 'Tense' },
  { character: 'Kael', original: 'Original voice track (not captured)', generated: 'voice-young-m', emotion: 'Neutral' },
  { character: 'Vetra', original: 'Original voice track (not captured)', generated: 'voice-deep-m', emotion: 'Angry' }
];

export const STORY_COMPANION_ENTRIES = [
  {
    topic: 'Where this sits in the story',
    body: 'The convoy subplot sits between the first gate chapter and the siege. Demo context.'
  },
  {
    topic: 'Who Vetra is',
    body: 'Vetra is introduced here for the first time. Nothing in reference notes connects her to earlier chapters.'
  }
];
