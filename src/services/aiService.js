/**
 * AI service boundary.
 *
 * No AI backend is connected. Every function below returns content from local
 * fixtures, and every response carries source: 'demo' so the UI can label it.
 * When a backend is added, replace these functions; the shapes stay the same.
 */
import {
  SCAN_RESULT,
  QUEST,
  ENEMY,
  BUILD,
  CHOICES,
  EXPLORATION,
  ACHIEVEMENTS,
  COOP,
  CONTINUITY,
  KNOWLEDGE,
  STORY_COMPANION_ENTRIES,
  LEARN_ENTRIES,
  COMMUNITY_ENTRIES,
  CHARACTER_VOICES,
  FIXTURE_NOTICE
} from '../data/fixtures.js';
import { DEMO_SCRIPT } from '../data/catalog.js';

export const AI_CAPABILITIES = {
  connected: false,
  provider: null,
  note: 'No AI backend connected. Panels show labelled demo fixtures.'
};

export const GAME_INTELLIGENCE = [
  {
    id: 'story-companion',
    title: 'Story Companion',
    purpose: 'Explains narrative context, characters and where the current scene sits in the story.',
    availability: 'Demo fixture content',
    tool: 'companion'
  },
  {
    id: 'quest-interpreter',
    title: 'Quest Interpreter',
    purpose: 'Breaks a quest into objectives, required items, locations and failure conditions.',
    availability: 'Demo fixture content',
    tool: 'quest'
  },
  {
    id: 'dialogue-decision',
    title: 'Dialogue Decision Intelligence',
    purpose: 'Compares dialogue choices and their likely consequences.',
    availability: 'Demo fixture content',
    tool: 'choices'
  },
  {
    id: 'personal-dictionary',
    title: 'Personal Game Dictionary',
    purpose: 'Keeps names and terms untranslated or translated your way.',
    availability: 'Works locally',
    tool: null
  },
  {
    id: 'visual-intelligence',
    title: 'Visual Game Intelligence',
    purpose: 'Reads a screenshot for objects, text, symbols and location hints.',
    availability: 'Image upload works; analysis is demo',
    tool: 'scanner'
  },
  {
    id: 'spoiler-protection',
    title: 'Spoiler Protection',
    purpose: 'Limits story information to what has already been seen.',
    availability: 'Works locally',
    tool: null
  },
  {
    id: 'character-voice',
    title: 'Character Voice Intelligence',
    purpose: 'Assigns voices and emotion per character.',
    availability: 'Selection works; no speech synthesis',
    tool: 'voice'
  },
  {
    id: 'learn-while-playing',
    title: 'Learn While Playing',
    purpose: 'Collects terms and vocabulary from dialogue while you play.',
    availability: 'Demo vocabulary list',
    tool: null
  },
  {
    id: 'community-translation',
    title: 'Community Translation Intelligence',
    purpose: 'Suggests translations other players proposed for the same game.',
    availability: 'Read-only demo entries',
    tool: null
  },
  {
    id: 'continuity',
    title: 'AI Game Continuity Engine',
    purpose: 'Remembers sessions: location, quests, decisions and unresolved clues.',
    availability: 'Records what happened in this app',
    tool: 'continuity'
  },
  {
    id: 'universal-brain',
    title: 'Universal Game Brain',
    purpose: 'Answers questions about story, characters, maps, items, bosses and mechanics.',
    availability: 'Demo knowledge entries',
    tool: null
  }
];

function demo(title, body, items) {
  return {
    ok: true,
    source: 'demo',
    notice: FIXTURE_NOTICE,
    title,
    body,
    items: items || []
  };
}

export function aiServiceResult(kind) {
  if (kind === 'scan') {
    return demo(
      'Screenshot analysis',
      SCAN_RESULT.location,
      [
        `Objects: ${SCAN_RESULT.objects.map((object) => `${object.name} (${object.note})`).join(', ')}`,
        `Detected text: ${SCAN_RESULT.text.join(', ')}`,
        `Detected symbols: ${SCAN_RESULT.symbols.join(', ')}`,
        `Suggestions: ${SCAN_RESULT.suggestions.join(' ')}`
      ]
    );
  }
  if (kind === 'exploration') {
    return demo(
      'Exploration analysis',
      EXPLORATION.confidence,
      [
        `Known locations: ${EXPLORATION.knownLocations.join(', ')}`,
        `Hidden locations: ${EXPLORATION.hiddenLocations.join(', ')}`,
        `Possible secrets: ${EXPLORATION.possibleSecrets.join(' ')}`,
        `Collectibles: ${EXPLORATION.collectibles.join(', ')}`,
        `Suggestions: ${EXPLORATION.suggestions.join(' ')}`
      ]
    );
  }
  return demo('Demo response', FIXTURE_NOTICE, []);
}

/**
 * Question answering. Without a backend this never invents an answer: it returns
 * a labelled demo response that points at the prepared fixtures instead.
 */
export function askAI({ question, kind }) {
  const label = kind === 'enemy' ? 'enemy' : kind === 'quest' ? 'quest' : 'game';
  const fixtureHint =
    kind === 'enemy'
      ? ENEMY.strategy
      : kind === 'quest'
        ? QUEST.suggestedNext
        : 'Open the Universal Game Brain to search the demo knowledge entries.';
  return demo(
    `Question about the ${label}`,
    `No AI backend is connected, so this question was not answered. Demo reference: ${fixtureHint}`,
    [`Your question: “${question}”`, `Fixture source: ${FIXTURE_NOTICE}`]
  );
}

/** Universal Game Brain search: filters local demo reference entries. */
export function brainSearch(query) {
  const needle = query.trim().toLowerCase();
  const matches = KNOWLEDGE.filter((entry) => {
    const haystack = `${entry.title} ${entry.category} ${entry.body} ${entry.version}`.toLowerCase();
    return haystack.includes(needle);
  });
  if (!matches.length) {
    return {
      ok: false,
      source: 'demo',
      notice: FIXTURE_NOTICE,
      body: `No demo reference entry matches “${query.trim()}”. The knowledge base is not connected, so this was not answered.`,
      items: KNOWLEDGE.map((entry) => `${entry.title} — ${entry.category}`)
    };
  }
  return {
    ok: true,
    source: 'demo',
    notice: FIXTURE_NOTICE,
    body: `${matches.length} demo reference entr${matches.length === 1 ? 'y' : 'ies'} matched.`,
    items: matches.map(
      (entry) =>
        `${entry.title} (${entry.category}, ${entry.version}) — ${entry.body} [${entry.confidence}]`
    )
  };
}

/** Companion reply from a fixed demo persona map. */
export function companionReply({ message, personality, style, gameTitle }) {
  const persona = personality === 'friend'
    ? 'your co-op buddy'
    : personality === 'story-guide'
      ? 'your story guide'
      : personality === 'tactical-analyst'
        ? 'your tactical analyst'
        : 'your coach';
  const styleNote =
    style === 'detailed'
      ? 'Detailed answers are the selected style.'
      : style === 'bullets'
        ? 'Bullet-point answers are the selected style.'
        : 'Short answers are the selected style.';
  const gameNote = gameTitle ? ` Active game: ${gameTitle}.` : ' No game selected yet.';
  return {
    role: 'assistant',
    source: 'demo',
    text: `I am acting as ${persona}. No AI backend is connected, so I cannot answer “${message}” yet. ${styleNote}${gameNote} Once connected, this panel will reply about dialogue, quests, fights and builds.`
  };
}

export function companionHistorySeed() {
  return [];
}

export function fixtureInventory() {
  return {
    quest: QUEST,
    enemy: ENEMY,
    build: BUILD,
    choices: CHOICES,
    exploration: EXPLORATION,
    achievements: ACHIEVEMENTS,
    coop: COOP,
    continuity: CONTINUITY,
    knowledge: KNOWLEDGE,
    story: STORY_COMPANION_ENTRIES,
    learn: LEARN_ENTRIES,
    community: COMMUNITY_ENTRIES,
    voices: CHARACTER_VOICES,
    script: DEMO_SCRIPT
  };
}
