import type { CharacterInstance } from './character-builder';
import type {
  CharacterBehaviorContext,
  CharacterBehaviorDefinition,
  CharacterBehaviorEvent,
  CharacterBehaviorSnapshot,
  CharacterBehaviorState,
  CharacterBehaviorStateId,
} from './behavior-types';

const MAX_DELTA_MS = 60_000;

export class CharacterBehaviorMachine<Payload = unknown> {
  private readonly character: CharacterInstance;
  private readonly states: ReadonlyMap<CharacterBehaviorStateId, CharacterBehaviorState<Payload>>;
  private readonly initialState: CharacterBehaviorStateId;
  private state: CharacterBehaviorState<Payload>;
  private elapsedMs = 0;
  private status: 'running' | 'paused' | 'destroyed' = 'running';

  constructor(character: CharacterInstance, definition: CharacterBehaviorDefinition<Payload>) {
    validateDefinition(definition);
    this.character = character;
    this.initialState = definition.initialState;
    this.states = new Map(definition.states.map((state) => [state.id, state]));
    this.state = this.getState(this.initialState);
    this.state.onEnter?.(this.context(0));
    for (const action of this.state.actions ?? []) action.onEnter?.(this.context(0));
  }

  get snapshot(): CharacterBehaviorSnapshot {
    return { stateId: this.state.id, status: this.status, elapsedMs: this.elapsedMs };
  }

  update(deltaMs: number): void {
    this.assertAlive();
    if (!Number.isFinite(deltaMs) || deltaMs < 0 || deltaMs > MAX_DELTA_MS)
      throw new Error(`Behavior delta must be between 0 and ${MAX_DELTA_MS} milliseconds.`);
    if (this.status !== 'running' || deltaMs === 0) return;

    this.elapsedMs += deltaMs;
    const context = this.context(deltaMs);
    this.state.onUpdate?.(context);
    for (const action of this.state.actions ?? []) action.onUpdate?.(context);
    this.transitionByTime();
  }

  send(event: CharacterBehaviorEvent, payload?: Payload): boolean {
    this.assertAlive();
    if (!event.trim()) throw new Error('Behavior events require a non-empty name.');
    if (this.status !== 'running') return false;
    const transition = (this.state.transitions ?? [])
      .filter((candidate) => candidate.event === event && candidate.guard?.(payload) !== false)
      .sort((first, second) => (second.priority ?? 0) - (first.priority ?? 0))[0];
    if (!transition) return false;
    this.transitionTo(transition.target, payload);
    return true;
  }

  pause(): void {
    this.assertAlive();
    this.status = 'paused';
  }

  resume(): void {
    this.assertAlive();
    this.status = 'running';
  }

  reset(): void {
    this.assertAlive();
    if (this.state.id !== this.initialState) this.transitionTo(this.initialState);
    else this.elapsedMs = 0;
  }

  cancel(): void {
    this.assertAlive();
    this.exitState();
    this.elapsedMs = 0;
    this.status = 'paused';
  }

  destroy(): void {
    if (this.status === 'destroyed') return;
    this.exitState();
    this.status = 'destroyed';
  }

  private transitionByTime(): void {
    const transition = (this.state.transitions ?? [])
      .filter((candidate) => candidate.afterMs !== undefined && this.elapsedMs >= candidate.afterMs)
      .sort((first, second) => {
        const priority = (second.priority ?? 0) - (first.priority ?? 0);
        return priority || (first.afterMs ?? 0) - (second.afterMs ?? 0);
      })[0];
    if (transition) this.transitionTo(transition.target);
  }

  private transitionTo(target: CharacterBehaviorStateId, payload?: Payload): void {
    const next = this.getState(target);
    this.exitState(payload);
    this.state = next;
    this.elapsedMs = 0;
    const context = this.context(0, payload);
    this.state.onEnter?.(context);
    for (const action of this.state.actions ?? []) action.onEnter?.(context);
  }

  private exitState(payload?: Payload): void {
    const context = this.context(0, payload);
    for (const action of [...(this.state.actions ?? [])].reverse()) action.onExit?.(context);
    this.state.onExit?.(context);
  }

  private context(deltaMs: number, payload?: Payload): CharacterBehaviorContext<Payload> {
    return {
      character: this.character,
      stateId: this.state.id,
      elapsedMs: this.elapsedMs,
      deltaMs,
      payload,
    };
  }

  private getState(id: CharacterBehaviorStateId): CharacterBehaviorState<Payload> {
    const state = this.states.get(id);
    if (!state) throw new Error(`Behavior state "${id}" does not exist.`);
    return state;
  }

  private assertAlive(): void {
    if (this.status === 'destroyed')
      throw new Error('Character behavior machine has been destroyed.');
  }
}

function validateDefinition<Payload>(definition: CharacterBehaviorDefinition<Payload>): void {
  if (!definition || !Array.isArray(definition.states) || definition.states.length === 0)
    throw new Error('Behavior definition requires at least one state.');
  const ids = new Set<string>();
  for (const state of definition.states) {
    if (!state.id.trim() || ids.has(state.id))
      throw new Error(`Invalid or duplicated behavior state "${state.id}".`);
    ids.add(state.id);
    const actionIds = new Set<string>();
    for (const action of state.actions ?? []) {
      if (!action.id.trim() || actionIds.has(action.id))
        throw new Error(`Invalid or duplicated behavior action "${action.id}".`);
      actionIds.add(action.id);
    }
    for (const transition of state.transitions ?? []) {
      if (!transition.event && transition.afterMs === undefined)
        throw new Error(`Behavior transition from "${state.id}" requires an event or afterMs.`);
      if (
        transition.afterMs !== undefined &&
        (!Number.isFinite(transition.afterMs) || transition.afterMs < 0)
      )
        throw new Error('Behavior transition afterMs must be a non-negative finite number.');
      if (transition.priority !== undefined && !Number.isFinite(transition.priority))
        throw new Error('Behavior transition priority must be finite.');
    }
  }
  if (!ids.has(definition.initialState))
    throw new Error(`Initial behavior state "${definition.initialState}" does not exist.`);
  for (const state of definition.states)
    for (const transition of state.transitions ?? [])
      if (!ids.has(transition.target))
        throw new Error(`Behavior target state "${transition.target}" does not exist.`);
}
