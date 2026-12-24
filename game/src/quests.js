// Quest chain engine: eight courier tasks, each lighting one lantern.
// Pure logic over a state object so tests can drive a whole playthrough.
import { QUESTS, landmarkById } from './config.js';
import { dist } from './world.js';

export function newQuestState() {
  return { index: 0, stage: 0, gathered: 0, lanternsLit: 1, finished: false, log: [] };
}

export function currentQuest(qs) {
  return qs.finished ? null : QUESTS[qs.index];
}

export function currentStage(qs) {
  const q = currentQuest(qs);
  return q ? q.stages[qs.stage] : null;
}

/** Where the golden route should point right now, or null. */
export function stageTarget(qs, npcs) {
  const stage = currentStage(qs);
  if (!stage) return null;
  if (stage.kind === 'talk') {
    const npc = npcs.find((n) => n.id === stage.npc);
    return npc ? { x: npc.x, y: npc.y, label: npc.name } : null;
  }
  if (stage.kind === 'reach') {
    const lm = landmarkById(stage.landmark);
    return lm ? { x: lm.x, y: lm.y, label: lm.name } : null;
  }
  return null; // gather stages: shards/pearls sparkle on the minimap instead
}

export function stageLabel(qs) {
  const stage = currentStage(qs);
  if (!stage) return 'Free roam — the vale is yours';
  if (stage.kind === 'gather') return `${stage.label} (${qs.gathered}/${stage.count})`;
  return stage.label;
}

function advanceStage(state, events) {
  const qs = state.quests;
  const quest = currentQuest(qs);
  qs.stage += 1;
  qs.gathered = 0;
  if (qs.stage < quest.stages.length) {
    events.push({ type: 'stage', text: quest.stages[qs.stage].label });
    return;
  }
  // Quest complete: pay, light a lantern, move on (or finish the game).
  state.coins += quest.reward;
  qs.lanternsLit += 1;
  qs.log.push(quest.id);
  events.push({ type: 'quest-done', quest, text: quest.done, reward: quest.reward });
  qs.index += 1;
  qs.stage = 0;
  if (qs.index >= QUESTS.length) {
    qs.finished = true;
    events.push({ type: 'game-won', text: 'All nine lanterns burn. The vale is lit for winter.' });
  } else {
    events.push({ type: 'quest-start', quest: currentQuest(qs), text: currentQuest(qs).brief });
  }
}

/** Talking to an NPC: completes a talk stage if this NPC is its target. */
export function talkTo(state, npcId) {
  const stage = currentStage(state.quests);
  const events = [];
  if (stage && stage.kind === 'talk' && stage.npc === npcId) advanceStage(state, events);
  return events;
}

/** Picking up an item: counts toward a gather stage of the same kind. */
export function collectItem(state, kind) {
  const stage = currentStage(state.quests);
  const events = [];
  if (stage && stage.kind === 'gather' && stage.item === kind) {
    state.quests.gathered += 1;
    if (state.quests.gathered >= stage.count) advanceStage(state, events);
  }
  return events;
}

/** Per-frame check: reach stages complete on arrival. */
export function checkReach(state) {
  const stage = currentStage(state.quests);
  const events = [];
  if (stage && stage.kind === 'reach') {
    const lm = landmarkById(stage.landmark);
    const p = state.player;
    if (lm && dist(p.x, p.y, lm.x, lm.y) < stage.radius) advanceStage(state, events);
  }
  return events;
}
