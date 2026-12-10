/** LIVE STUDIO — the in-game workspace with contextual AI tool panels. */
import {
  h,
  badge,
  emptyState,
  bulletList,
  definitionList,
  sourceBadge
} from '../components/dom.js';
import {
  button,
  buttonRow,
  textField,
  selectField,
  checkboxField,
  rangeField
} from '../components/formControls.js';
import {
  dialogueSegment,
  toolPanel,
  aiResponse,
  demoNote,
  imageUploader,
  noticeBar,
  statusIndicator
} from '../components/panels.js';
import { languageSummary, spoilerSelector } from '../components/selectors.js';
import { engineHeadline } from '../services/translationEngine.js';
import {
  QUEST,
  ENEMY,
  BUILD,
  CHOICES,
  EXPLORATION,
  ACHIEVEMENTS,
  COOP,
  CONTINUITY,
  CHARACTER_VOICES,
  FIXTURE_NOTICE
} from '../data/fixtures.js';
import {
  VOICES,
  EMOTIONS,
  COMPANION_PERSONALITIES,
  COMPANION_STYLES,
  COOP_ROLES,
  LANGUAGES,
  SUBTITLE_POSITIONS,
  FONT_SIZES,
  modeLabel,
  voiceLabel,
  languageLabel,
  languageDirection,
  platformLabel,
  displayRoleLabel,
  DISPLAY_ROLES,
  ACCOUNT_LINKS
} from '../data/catalog.js';

const TOOLS = [
  { id: 'voice', label: 'AI Voice & Dubbing' },
  { id: 'scanner', label: 'World Scanner' },
  { id: 'quest', label: 'Smart Quest Interpreter' },
  { id: 'enemy', label: 'Boss & Enemy Intelligence' },
  { id: 'build', label: 'Build Intelligence' },
  { id: 'choices', label: 'Choice Simulator' },
  { id: 'exploration', label: 'Exploration Intelligence' },
  { id: 'achievements', label: 'Achievement Hunter' },
  { id: 'companion', label: 'Personal AI Companion' },
  { id: 'coop', label: 'Co-op Intelligence' },
  { id: 'devices', label: 'Multi-device Subtitles' },
  { id: 'continuity', label: 'AI Game Continuity' }
];

const TOOL_META = {
  voice: {
    title: 'AI Voice & Dubbing',
    description: 'Per-character generated voices and audio balance.'
  },
  scanner: {
    title: 'World Scanner',
    description: 'Submit a screenshot and ask what the AI should look for.'
  },
  quest: {
    title: 'Smart Quest Interpreter',
    description: 'Objectives, items, locations and failure conditions.'
  },
  enemy: {
    title: 'Boss & Enemy Intelligence',
    description: 'Weaknesses, resistances, patterns and strategy.'
  },
  build: {
    title: 'Build Intelligence',
    description: 'Current build, recommended build and the reasoning.'
  },
  choices: {
    title: 'Choice Simulator',
    description: 'Dialogue choices, consequences and spoiler filtering.'
  },
  exploration: {
    title: 'Exploration Intelligence',
    description: 'Locations, secrets, collectibles and route suggestions.'
  },
  achievements: {
    title: 'Achievement Hunter',
    description: 'Available, completed, hidden and missable achievements.'
  },
  companion: {
    title: 'Personal AI Companion',
    description: 'Coach, friend, story guide or tactical analyst.'
  },
  coop: {
    title: 'Co-op Intelligence',
    description: 'Team roles, objective and multilingual chat translation.'
  },
  devices: {
    title: 'Multi-device Subtitles',
    description: 'Send the translated subtitles to a TV, monitor or phone on the same network.'
  },
  continuity: {
    title: 'AI Game Continuity',
    description: 'Compact session memory for picking the game back up.'
  }
};

function devicesContent(state, actions) {
  const relay = state.relay;
  const mirrored = relay.devices
    .filter((device) =>
      device.role === 'phone' || device.role === 'tablet'
        ? relay.mirrorPhone
        : relay.mirrorTv
    )
    .map((device) => device.name);

  return h(
    'div',
    {},
    definitionList([
      [
        'Relay status',
        relay.status === 'Error'
          ? 'Error — no relay answered on this network'
          : 'Unsupported — this web build cannot host a server'
      ],
      ['Relay address', relay.address],
      ['Subtitle channel', 'Local server on your network (LAN)'],
      ['Receiving displays', `${relay.devices.length} saved`],
      ['Mirroring now', mirrored.length ? mirrored.join(' · ') : 'No display selected']
    ]),
    h(
      'div',
      { class: 'fieldset' },
      h('h4', {}, 'Local relay server'),
      textField({
        id: 'relay-address',
        label: 'Relay address',
        value: relay.address,
        placeholder: 'http://192.168.1.10:8787',
        hint: 'Address of the relay app on your computer or NAS. The console, this phone and the TV must share the network.',
        onChange: (value) => actions.setRelayField('address', value)
      }),
      checkboxField({
        id: 'relay-enabled',
        label: 'Use the local relay',
        checked: relay.enabled,
        hint: 'A browser page cannot open a listening server, so this stays a preference until the relay app exists.',
        onChange: (checked) => actions.setRelayField('enabled', checked)
      }),
      checkboxField({
        id: 'relay-mirror-tv',
        label: 'Show subtitles on TV / monitor',
        checked: relay.mirrorTv,
        onChange: (checked) => actions.setRelayField('mirrorTv', checked)
      }),
      checkboxField({
        id: 'relay-mirror-phone',
        label: 'Show subtitles on the paired phone',
        checked: relay.mirrorPhone,
        onChange: (checked) => actions.setRelayField('mirrorPhone', checked)
      }),
      relay.error ? h('p', { class: 'error', role: 'alert' }, relay.error) : null,
      buttonRow([
        button({ label: 'Test connection', onClick: () => actions.testRelay() })
      ])
    ),
    h('h4', {}, 'Receiving displays'),
    relay.devices.length
      ? h(
          'ul',
          { class: 'bullet-list' },
          relay.devices.map((device) =>
            h(
              'li',
              {},
              `${device.name} — ${displayRoleLabel(device.role)} `,
              sourceBadge('unsupported', 'Not connected'),
              ' ',
              button({
                label: 'Remove',
                ariaLabel: `Remove ${device.name}`,
                onClick: () => actions.removeRelayDevice(device.id)
              })
            )
          )
        )
      : emptyState('No receiving display saved yet.'),
    h(
      'div',
      { class: 'fieldset' },
      h('h4', {}, 'Add a receiving display'),
      textField({
        id: 'relay-device-name',
        label: 'Display name',
        value: relay.draft.name,
        placeholder: 'e.g. Bedroom TV',
        error: relay.draft.error,
        onInput: (value) => actions.setRelayDraftField('name', value)
      }),
      selectField({
        id: 'relay-device-role',
        label: 'Display role',
        value: relay.draft.role,
        options: DISPLAY_ROLES.map((role) => ({ value: role.id, label: role.label })),
        onChange: (value) => actions.setRelayDraftField('role', value)
      }),
      buttonRow([
        button({
          label: 'Add display',
          variant: 'primary',
          onClick: () => actions.addRelayDevice()
        })
      ])
    ),
    h('h4', {}, 'Game account links'),
    h(
      'ul',
      { class: 'bullet-list' },
      ACCOUNT_LINKS.map((link) =>
        h(
          'li',
          {},
          `${link.label} `,
          sourceBadge('unsupported', 'Not linkable here'),
          ` — ${link.reason}`
        )
      )
    ),
    demoNote(
      'Subtitles reach a TV, monitor or phone only through a relay app on a computer on the same network. This web build captures no console audio and cannot host that server.'
    )
  );
}

function voiceContent(state, actions) {
  const config = state.config;
  const segments = state.engine.segments;
  const speaker = segments.length ? segments[0].speaker : 'No active character';

  return h(
    'div',
    {},
    definitionList([
      ['Character name', speaker],
      ['Original voice', 'Not captured — no audio input backend is connected'],
      ['Generated voice', voiceLabel(config.voiceId)]
    ]),
    h(
      'div',
      { class: 'fieldset' },
      h('h4', {}, 'Voice'),
      selectField({
        id: 'voice-generated',
        label: 'Generated voice',
        value: config.voiceId,
        options: VOICES.map((voice) => ({ value: voice.id, label: voice.label })),
        onChange: (value) => actions.setConfigField('voiceId', value)
      }),
      selectField({
        id: 'voice-emotion',
        label: 'Emotion / style',
        value: config.voiceEmotion,
        options: EMOTIONS.map((emotion) => ({ value: emotion, label: emotion })),
        onChange: (value) => actions.setConfigField('voiceEmotion', value)
      }),
      rangeField({
        id: 'voice-speed',
        label: 'Speech speed',
        value: config.speechSpeed,
        min: 0.5,
        max: 2,
        step: 0.1,
        format: (value) => `${Number(value).toFixed(1)}×`,
        onInput: (value) => actions.setConfigField('speechSpeed', value)
      }),
      rangeField({
        id: 'voice-pitch',
        label: 'Voice pitch (semitones)',
        value: config.voicePitch,
        min: -12,
        max: 12,
        step: 1,
        format: (value) => `${value} st`,
        onInput: (value) => actions.setConfigField('voicePitch', value)
      }),
      checkboxField({
        id: 'voice-enabled',
        label: 'Enable AI dubbing',
        checked: config.dubbingEnabled,
        hint: 'Enabling dubbing requests a generated voice track, which is unavailable without a speech backend.',
        onChange: (checked) => actions.setOutputFlag('dubbing', checked)
      }),
      buttonRow([
        button({ label: 'Preview voice', onClick: () => actions.previewVoice() })
      ])
    ),
    h(
      'div',
      { class: 'fieldset' },
      h('h4', {}, 'Balance'),
      rangeField({
        id: 'voice-original-balance',
        label: 'Original audio balance',
        value: config.originalVolume,
        onInput: (value) => actions.setConfigField('originalVolume', value)
      }),
      rangeField({
        id: 'voice-generated-balance',
        label: 'Generated audio balance',
        value: config.translatedVolume,
        onInput: (value) => actions.setConfigField('translatedVolume', value)
      })
    ),
    h('h4', {}, 'Characters in this session'),
    h(
      'ul',
      { class: 'bullet-list' },
      CHARACTER_VOICES.map((entry) =>
        h(
          'li',
          {},
          `${entry.character} — planned voice ${voiceLabel(entry.generated)}, emotion ${entry.emotion}. ${entry.original}.`
        )
      )
    ),
    demoNote(FIXTURE_NOTICE)
  );
}

function scannerContent(state, actions) {
  return h(
    'div',
    {},
    imageUploader({
      id: 'scan-image',
      label: 'Screenshot or image',
      image: state.scan.image,
      error: state.scan.error,
      hint: 'Uses a file from your device. Analysis comes from a demo fixture.',
      onSelect: (payload) => actions.setImage('scan', payload),
      onClear: () => actions.clearImage('scan')
    }),
    textField({
      id: 'scan-question',
      label: 'Question about this image',
      value: state.scan.question,
      placeholder: 'e.g. what is this chest, and can I open it?',
      hint: 'Optional. The answer is a demo fixture, not a model response.',
      onInput: (value) => actions.setScanQuestion(value)
    }),
    buttonRow([
      button({
        label: 'Scan image',
        variant: 'primary',
        disabled: !state.scan.image,
        onClick: () => actions.runScan()
      })
    ]),
    state.scan.result
      ? aiResponse({
          title: state.scan.result.title,
          source: state.scan.result.source,
          body: state.scan.result.body,
          items: state.scan.result.items,
          footer: h('p', { class: 'hint' }, FIXTURE_NOTICE)
        })
      : emptyState('No scan yet. Add an image, then scan it.')
  );
}

function questContent(state, actions) {
  const completed = QUEST.objectives.filter((objective) => objective.done);
  const remaining = QUEST.objectives.filter((objective) => !objective.done);
  return h(
    'div',
    {},
    definitionList([
      ['Current quest', QUEST.title],
      ['Description', QUEST.description],
      ['Required items', QUEST.requiredItems.join(', ')],
      ['Important locations', QUEST.locations.join(', ')],
      ['Suggested next action', QUEST.suggestedNext]
    ]),
    h('h4', {}, 'Completed objectives'),
    completed.length
      ? bulletList(completed.map((objective) => objective.text))
      : emptyState('No objectives completed yet in the demo quest.'),
    h('h4', {}, 'Remaining objectives'),
    remaining.length
      ? bulletList(remaining.map((objective) => objective.text))
      : emptyState('All demo objectives are complete.'),
    h('h4', {}, 'Possible failure conditions'),
    bulletList(QUEST.failureConditions),
    h(
      'div',
      { class: 'form' },
      textField({
        id: 'quest-question',
        label: 'Ask about this quest',
        value: state.quest.question,
        placeholder: 'e.g. where is the toll house?',
        error: state.quest.error,
        onInput: (value) => actions.setQuestQuestion(value)
      }),
      buttonRow([
        button({
          label: 'Ask about the quest',
          variant: 'primary',
          onClick: () => actions.askQuest()
        })
      ])
    ),
    state.quest.answer
      ? aiResponse({
          title: state.quest.answer.title,
          source: state.quest.answer.source,
          body: state.quest.answer.body,
          items: state.quest.answer.items
        })
      : null,
    demoNote(FIXTURE_NOTICE)
  );
}

function enemyContent(state, actions) {
  return h(
    'div',
    {},
    definitionList([
      ['Enemy / boss', ENEMY.name],
      ['Type', ENEMY.type],
      ['Confidence / source', `${ENEMY.confidence} — ${ENEMY.source}`]
    ]),
    h('h4', {}, 'Weaknesses'),
    bulletList(ENEMY.weaknesses),
    h('h4', {}, 'Resistances'),
    bulletList(ENEMY.resistances),
    h('h4', {}, 'Attack patterns'),
    bulletList(ENEMY.attackPatterns),
    h('h4', {}, 'Recommended equipment'),
    bulletList(ENEMY.recommendedEquipment),
    h('h4', {}, 'Suggested strategy'),
    h('p', {}, ENEMY.strategy),
    h(
      'div',
      { class: 'form' },
      textField({
        id: 'enemy-question',
        label: 'Ask about this fight',
        value: state.enemy.question,
        placeholder: 'e.g. what should I do in phase two?',
        error: state.enemy.error,
        onInput: (value) => actions.setEnemyQuestion(value)
      }),
      buttonRow([
        button({
          label: 'Ask about the enemy',
          variant: 'primary',
          onClick: () => actions.askEnemy()
        })
      ])
    ),
    state.enemy.answer
      ? aiResponse({
          title: state.enemy.answer.title,
          source: state.enemy.answer.source,
          body: state.enemy.answer.body,
          items: state.enemy.answer.items
        })
      : null,
    demoNote(FIXTURE_NOTICE)
  );
}

function buildContent() {
  const current = BUILD.current;
  const recommended = BUILD.recommended;
  return h(
    'div',
    {},
    h('h4', {}, current.name),
    definitionList([
      ['Skills', current.skills.join(', ')],
      ['Weapons', current.weapons.join(', ')],
      ['Equipment', current.equipment.join(', ')],
      ['Abilities', current.abilities.join(', ')]
    ]),
    h('h4', {}, recommended.name),
    definitionList([
      ['Skills', recommended.skills.join(', ')],
      ['Weapons', recommended.weapons.join(', ')],
      ['Equipment', recommended.equipment.join(', ')],
      ['Abilities', recommended.abilities.join(', ')]
    ]),
    h('h4', {}, 'Build comparison'),
    bulletList(BUILD.comparison),
    h('h4', {}, 'Why this is recommended'),
    h('p', {}, BUILD.explanation),
    demoNote(FIXTURE_NOTICE)
  );
}

function choicesContent(state, actions) {
  const allowed = CHOICES.visibleAt[state.spoilerLevel] || [];
  const visible = CHOICES.choices.filter((choice) => allowed.includes(choice.id));
  return h(
    'div',
    {},
    h('p', {}, CHOICES.originalDialogue),
    spoilerSelector({
      value: state.spoilerLevel,
      onChange: (value) => actions.setSpoilerLevel(value)
    }),
    h(
      'p',
      { class: 'hint' },
      `${visible.length} of ${CHOICES.choices.length} demo choices are shown at this spoiler level.`
    ),
    visible.length
      ? h(
          'ul',
          { class: 'choice-list' },
          visible.map((choice) =>
            h(
              'li',
              {},
              h('strong', {}, choice.text),
              ' ',
              choice.confidence.toLowerCase().includes('confirmed')
                ? badge(choice.confidence, 'confirmed')
                : badge(choice.confidence, 'prediction'),
              h('p', { class: 'muted' }, 'Possible consequences:'),
              bulletList(choice.consequences),
              definitionList([
                ['Character relationship', choice.relationshipEffect],
                ['Quest effect', choice.questEffect]
              ])
            )
          )
        )
      : emptyState('No demo choices are visible at this spoiler level.'),
    demoNote(FIXTURE_NOTICE)
  );
}

function explorationContent(state, actions) {
  return h(
    'div',
    {},
    imageUploader({
      id: 'exploration-image',
      label: 'Map or screenshot',
      image: state.exploration.image,
      error: state.exploration.error,
      hint: 'Optional image for your own reference. Nothing is uploaded.',
      onSelect: (payload) => actions.setImage('exploration', payload),
      onClear: () => actions.clearImage('exploration')
    }),
    buttonRow([
      button({
        label: 'Analyse exploration',
        variant: 'primary',
        disabled: !state.exploration.image,
        onClick: () => actions.runExploration()
      })
    ]),
    state.exploration.result
      ? aiResponse({
          title: state.exploration.result.title,
          source: state.exploration.result.source,
          body: state.exploration.result.body,
          items: state.exploration.result.items
        })
      : h(
          'div',
          {},
          h('h4', {}, 'Known locations'),
          bulletList(EXPLORATION.knownLocations),
          h('h4', {}, 'Hidden locations'),
          bulletList(EXPLORATION.hiddenLocations),
          h('h4', {}, 'Possible secrets'),
          bulletList(EXPLORATION.possibleSecrets),
          h('h4', {}, 'Collectibles'),
          bulletList(EXPLORATION.collectibles),
          h('h4', {}, 'Exploration suggestions'),
          bulletList(EXPLORATION.suggestions),
          sourceBadge('demo', EXPLORATION.confidence)
        ),
    demoNote('Map data is not read from the game. Locations above are fixtures.')
  );
}

function achievementsContent() {
  const completed = ACHIEVEMENTS.filter((item) => item.state === 'Completed');
  const available = ACHIEVEMENTS.filter((item) => item.state === 'Available');
  const hidden = ACHIEVEMENTS.filter((item) => item.state === 'Hidden');
  const missable = ACHIEVEMENTS.filter((item) => item.state === 'Missable');
  const stateBadge = (value) => {
    if (value === 'Completed') return badge('Completed', 'confirmed');
    if (value === 'Missable') return badge('Missable', 'error');
    if (value === 'Hidden') return badge('Hidden', 'unsupported');
    return badge('Available', 'ready');
  };
  return h(
    'div',
    {},
    h(
      'p',
      { class: 'muted' },
      `Progress in this demo list: ${completed.length} of ${ACHIEVEMENTS.length} completed. Progress is not read from the game.`
    ),
    h(
      'ul',
      { class: 'bullet-list' },
      ACHIEVEMENTS.map((item) => h('li', {}, `${item.title} `, stateBadge(item.state), ` — ${item.hint}`))
    ),
    h('h4', {}, 'Suggested next achievement'),
    h('p', {}, available.length ? available[0].hint : 'No available demo achievement to suggest.'),
    demoNote(FIXTURE_NOTICE)
  );
}

function companionContent(state, actions) {
  const companion = state.companion;
  return h(
    'div',
    {},
    h(
      'div',
      { class: 'fieldset' },
      h('h4', {}, 'Companion setup'),
      selectField({
        id: 'companion-personality',
        label: 'Companion personality',
        value: companion.personality,
        options: COMPANION_PERSONALITIES.map((personality) => ({
          value: personality.id,
          label: personality.label
        })),
        onChange: (value) => actions.setCompanionField('personality', value)
      }),
      selectField({
        id: 'companion-style',
        label: 'Response style',
        value: companion.style,
        options: COMPANION_STYLES.map((style) => ({ value: style.id, label: style.label })),
        onChange: (value) => actions.setCompanionField('style', value)
      }),
      selectField({
        id: 'companion-voice',
        label: 'Companion voice',
        value: companion.voiceId,
        options: VOICES.map((voice) => ({ value: voice.id, label: voice.label })),
        onChange: (value) => actions.setCompanionField('voiceId', value)
      })
    ),
    h('h4', {}, 'Conversation history'),
    companion.messages.length
      ? h(
          'ul',
          { class: 'message-list' },
          companion.messages.map((message) =>
            h(
              'li',
              { class: message.role === 'user' ? 'message message--user' : 'message' },
              h('strong', {}, message.role === 'user' ? 'You' : 'Companion'),
              message.role === 'user' ? null : badge('Demo reply', 'demo'),
              h('p', {}, message.text)
            )
          )
        )
      : emptyState('No conversation yet. Ask the companion something below.'),
    h(
      'div',
      { class: 'form' },
      textField({
        id: 'companion-draft',
        label: 'Ask the companion',
        value: companion.draft,
        placeholder: 'e.g. should I hand over the ledger?',
        error: companion.error,
        onInput: (value) => actions.setCompanionDraft(value)
      }),
      buttonRow([
        button({
          label: 'Send',
          variant: 'primary',
          onClick: () => actions.sendCompanionMessage()
        }),
        button({
          label: 'Clear conversation',
          disabled: !companion.messages.length,
          onClick: () => actions.clearCompanion()
        })
      ])
    ),
    demoNote('Replies are fixed demo text. No AI model is connected.')
  );
}

function coopContent(state, actions) {
  const coop = state.coop;
  return h(
    'div',
    {},
    selectField({
      id: 'coop-mode',
      label: 'Multiplayer mode',
      value: coop.mode,
      options: [
        { value: 'online-coop', label: 'Online co-op' },
        { value: 'splitscreen', label: 'Split-screen' },
        { value: 'pvp', label: 'Competitive' },
        { value: 'none', label: 'Single player' }
      ],
      onChange: (value) => actions.setCoopField('mode', value)
    }),
    h('h4', {}, 'Team members'),
    h(
      'ul',
      { class: 'bullet-list' },
      coop.members.map((member) =>
        h(
          'li',
          {},
          `${member.name} — ${member.role}, ${languageLabel(member.language)} `,
          button({
            label: 'Remove',
            ariaLabel: `Remove ${member.name}`,
            onClick: () => actions.removeCoopMember(member.id)
          })
        )
      )
    ),
    h(
      'div',
      { class: 'fieldset' },
      h('h4', {}, 'Add team member'),
      textField({
        id: 'coop-member-name',
        label: 'Name',
        value: coop.draft.name,
        error: coop.draft.error,
        onInput: (value) => actions.setCoopDraftField('name', value)
      }),
      selectField({
        id: 'coop-member-role',
        label: 'Role',
        value: coop.draft.role,
        options: COOP_ROLES.map((role) => ({ value: role, label: role })),
        onChange: (value) => actions.setCoopDraftField('role', value)
      }),
      selectField({
        id: 'coop-member-language',
        label: 'Communication language',
        value: coop.draft.language,
        options: LANGUAGES.map((language) => ({
          value: language.code,
          label: language.label
        })),
        onChange: (value) => actions.setCoopDraftField('language', value)
      }),
      buttonRow([
        button({
          label: 'Add member',
          variant: 'primary',
          onClick: () => actions.addCoopMember()
        })
      ])
    ),
    textField({
      id: 'coop-objective',
      label: 'Team objective',
      value: coop.objective,
      onChange: (value) => actions.setCoopField('objective', value)
    }),
    h('h4', {}, 'Tactical recommendations'),
    bulletList(COOP.recommendations),
    h(
      'div',
      { class: 'form' },
      textField({
        id: 'coop-chat',
        label: 'Team chat message to translate',
        value: coop.chat.text,
        placeholder: 'Type what a teammate wrote',
        error: coop.chat.error,
        onInput: (value) => actions.setCoopChatText(value)
      }),
      buttonRow([
        button({
          label: `Translate chat to ${languageLabel(state.config.targetLanguage)}`,
          variant: 'primary',
          onClick: () => actions.translateChat()
        })
      ])
    ),
    coop.chat.result
      ? aiResponse({
          title: `Chat translation (${languageLabel(state.config.targetLanguage)})`,
          source: coop.chat.result.source,
          body: coop.chat.result.body,
          items: coop.chat.result.items
        })
      : null,
    demoNote('Team data is local. Chat translation needs a translation backend.')
  );
}

function continuityContent(state, actions) {
  const sessions = state.sessions;
  const last = state.resumeContext || sessions[0] || null;
  const storedSegments =
    last && Array.isArray(last.segments) ? last.segments.length : 0;
  return h(
    'div',
    {},
    h('h4', {}, 'Recorded by this app'),
    definitionList([
      [
        'Previous session summary',
        last
          ? `${last.gameTitle} · ${last.segmentCount} segments · ${new Date(last.startedAt).toLocaleString()}`
          : 'No session recorded yet.'
      ],
      [
        'Dialogue stored for this resume',
        last
          ? storedSegments
            ? `${storedSegments} dialogue segment(s)`
            : 'None — recorded before dialogue snapshots'
          : '—'
      ]
    ]),
    last && last.summary ? bulletList(last.summary) : null,
    buttonRow([
      button({
        label: 'Resume context',
        variant: 'primary',
        disabled: !last,
        onClick: () => {
          if (!last) return;
          actions.resumeSession(last.id);
        }
      })
    ]),
    h('h4', {}, 'Session history'),
    sessions.length
      ? h(
          'ul',
          { class: 'bullet-list' },
          sessions.map((session) =>
            h(
              'li',
              {},
              `${session.gameTitle} — ${new Date(session.startedAt).toLocaleString()} (${session.segmentCount} segments) `
            )
          )
        )
      : emptyState('No sessions yet. Stop a translation to record one.'),
    h('h4', {}, 'Demo story context (not from your game)'),
    definitionList([
      ['Last known location', CONTINUITY.lastLocation],
      ['Active mission', CONTINUITY.activeQuests.join(' · ')],
      ['Important decisions', CONTINUITY.decisions.join(' · ')],
      ['Unresolved clues', CONTINUITY.clues.join(' · ')]
    ]),
    demoNote(
      'Story facts are local reference fixtures. Only what happened in this app is remembered; save-game data is not available.'
    )
  );
}

function toolContent(toolId, state, actions) {
  if (toolId === 'voice') return voiceContent(state, actions);
  if (toolId === 'scanner') return scannerContent(state, actions);
  if (toolId === 'quest') return questContent(state, actions);
  if (toolId === 'enemy') return enemyContent(state, actions);
  if (toolId === 'build') return buildContent();
  if (toolId === 'choices') return choicesContent(state, actions);
  if (toolId === 'exploration') return explorationContent(state, actions);
  if (toolId === 'achievements') return achievementsContent();
  if (toolId === 'companion') return companionContent(state, actions);
  if (toolId === 'coop') return coopContent(state, actions);
  if (toolId === 'devices') return devicesContent(state, actions);
  if (toolId === 'continuity') return continuityContent(state, actions);
  return null;
}

function positionLabel(id) {
  const found = SUBTITLE_POSITIONS.find((position) => position.id === id);
  return found ? found.label : id;
}

function fontSizeLabel(id) {
  const found = FONT_SIZES.find((size) => size.id === id);
  return found ? found.label : id;
}

function livePanel(state, actions) {
  const config = state.config;
  const segments = state.engine.segments;
  const current = segments[0] || null;
  const running = state.engine.phase === 'running';
  const paused = state.engine.phase === 'paused';
  const active = running || paused;

  // Per-text direction: the original follows its own language, the translation
  // follows the target language, so Persian renders RTL inside an LTR shell.
  const sourceLanguage =
    current && current.sourceLanguage !== 'auto' ? current.sourceLanguage : 'en';
  const sourceDir = languageDirection(sourceLanguage);
  const targetDir = languageDirection(current ? current.targetLanguage : config.targetLanguage);

  const panel = h(
    'section',
    { class: 'live-panel', id: 'live-translation-panel' },
    h('h2', {}, 'Live translation'),
    h(
      'p',
      { class: 'muted' },
      `${languageSummary(config)} · ${modeLabel(config.mode)}`
    ),
    active
      ? null
      : h(
          'p',
          { class: 'hint' },
          'Translation is not running. The last demo segments stay visible below.'
        )
  );

  if (!current) {
    panel.appendChild(
      emptyState(
        'No dialogue yet. Start translation to generate demo dialogue segments.',
        button({
          label: 'Start translation',
          variant: 'primary',
          onClick: () => actions.startTranslation()
        })
      )
    );
    return panel;
  }

  panel.appendChild(
    h(
      'div',
      { class: 'subtitle-preview' },
      h(
        'p',
        { class: 'muted' },
        `Subtitle preview · ${positionLabel(config.subtitlePrefs.position)} · ${fontSizeLabel(config.subtitlePrefs.fontSize)} · Text direction: ${targetDir.toUpperCase()}`
      ),
      config.subtitlePrefs.showOriginal
        ? h(
            'p',
            { class: 'bidi-text', dir: sourceDir, lang: sourceLanguage },
            `[${current.sourceLanguage}] ${current.original}`
          )
        : h('p', { class: 'muted' }, 'Original dialogue is hidden by your subtitle settings.'),
      config.subtitlePrefs.showTranslation
        ? h(
            'p',
            {
              class: 'bidi-text',
              dir: targetDir,
              lang: current.targetLanguage
            },
            current.translation ||
              'No demo translation for this target language. A translation backend is required.'
          )
        : h('p', { class: 'muted' }, 'Translated dialogue is hidden by your subtitle settings.')
    )
  );

  panel.appendChild(
    h(
      'div',
      { class: 'live-current' },
      h(
        'div',
        { class: 'live-current__header' },
        h('strong', {}, current.speaker),
        badge(`Translation: ${current.translationStatus}`, current.translationStatus === 'demo' ? 'demo' : 'unsupported'),
        badge(`Audio: ${current.audioStatus}`, 'unsupported')
      ),
      h(
        'p',
        { class: 'live-current__original bidi-text', dir: sourceDir, lang: sourceLanguage },
        current.original
      ),
      h(
        'p',
        {
          class: 'live-current__translation bidi-text',
          dir: targetDir,
          lang: current.targetLanguage
        },
        current.translation || 'Translation unavailable in demo mode for this target language.'
      ),
      h(
        'div',
        { class: 'button-row' },
        active
          ? button({
              label: running ? 'Pause translation' : 'Resume translation',
              onClick: () => {
                if (running) actions.pauseTranslation();
                else actions.resumeTranslation();
              }
            })
          : button({
              label: 'Start translation',
              variant: 'primary',
              onClick: () => actions.startTranslation()
            }),
        button({
          label: 'Stop translation',
          disabled: !active,
          onClick: () => actions.stopTranslation()
        })
      )
    )
  );

  panel.appendChild(
    h(
      'div',
      { class: 'correction-entry' },
      state.correction
        ? null
        : button({
            label: 'Correct this translation',
            onClick: () => actions.startCorrection(current.id, current.translation || '')
          })
    )
  );

  panel.appendChild(h('h3', {}, `Recent dialogue (${segments.length})`));
  panel.appendChild(
    h(
      'ul',
      { class: 'dialogue-list' },
      segments.map((segment) =>
        dialogueSegment({
          segment,
          correction: state.correction,
          actions: {
            startCorrection: (id, text) => actions.startCorrection(id, text),
            setCorrectionText: (text) => actions.setCorrectionText(text),
            saveCorrection: () => actions.saveCorrection(),
            cancelCorrection: () => actions.cancelCorrection()
          }
        })
      )
    )
  );

  return panel;
}

export function renderStudio(app) {
  const { state, actions, navigate } = app;
  const phase = state.engine.phase;
  const active = phase === 'running' || phase === 'paused';
  const headline = engineHeadline(state);

  const header = h(
    'header',
    { class: 'view-header' },
    h('h1', {}, 'Live Studio'),
    h(
      'p',
      { class: 'muted' },
      state.activeGame
        ? `${state.activeGame.title} · ${platformLabel(
            state.activeGame.platform
          )} · ${languageSummary(state.config)} · ${modeLabel(state.config.mode)}`
        : 'No active game.'
    ),
    statusIndicator({
      status: headline.status,
      source: headline.source || undefined,
      value: headline.detail
    }),
    state.notice ? noticeBar(state.notice, () => actions.dismissNotice()) : null,
    h(
      'div',
      { class: 'button-row' },
      button({ label: 'Back to Home', onClick: () => navigate('home') }),
      button({
        label: 'Full-screen subtitles',
        onClick: () => actions.openOverlayDisplay()
      }),
      button({
        label: phase === 'running' ? 'Pause' : 'Resume',
        disabled: !active,
        onClick: () => {
          if (phase === 'running') actions.pauseTranslation();
          else actions.resumeTranslation();
        }
      }),
      button({
        label: 'Stop translation',
        disabled: !active,
        onClick: () => actions.stopTranslation()
      }),
      button({ label: 'Settings', onClick: () => navigate('settings') })
    )
  );

  if (!state.activeGame) {
    return h(
      'div',
      { class: 'view view--studio' },
      header,
      emptyState(
        'Live Studio needs an active game context. Select a game on Home, then start translation.',
        button({
          label: 'Go to Home',
          variant: 'primary',
          onClick: () => navigate('home')
        })
      )
    );
  }

  const openToolId = state.studioTool;
  const openToolMeta = openToolId ? TOOL_META[openToolId] : null;

  const toolNav = h(
    'ul',
    { class: 'tool-nav' },
    TOOLS.map((tool) =>
      h(
        'li',
        {},
        button({
          label: tool.label,
          ariaPressed: openToolId === tool.id,
          onClick: () => actions.setStudioTool(tool.id)
        })
      )
    )
  );

  const aside = h(
    'aside',
    { class: openToolId ? 'studio-aside is-open' : 'studio-aside', 'aria-label': 'AI tools' },
    h('h2', {}, 'AI tools'),
    h(
      'p',
      { class: 'section-note' },
      'Every tool opens here. Demo fixtures are labelled; nothing is invented.'
    ),
    toolNav,
    openToolId && openToolMeta
      ? toolPanel({
          id: 'studio-tool-panel',
          title: openToolMeta.title,
          description: openToolMeta.description,
          onClose: () => actions.closeStudioTool(),
          children: toolContent(openToolId, state, actions)
        })
      : null
  );

  const main = h(
    'div',
    { class: 'studio-main' },
    phase === 'idle'
      ? h(
          'section',
          { class: 'block' },
          h('h2', {}, 'Translation is not running'),
          h(
            'p',
            {},
            'Start the demo engine to begin generating labelled demo dialogue for this game.'
          ),
          buttonRow([
            button({
              label: 'Start translation',
              variant: 'primary',
              onClick: () => actions.startTranslation()
            })
          ])
        )
      : livePanel(state, actions)
  );

  return h('div', { class: 'view view--studio' }, header, h('div', { class: 'studio-body' }, main, aside));
}
