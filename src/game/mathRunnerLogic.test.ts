import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialRunnerState,
  cutJumpVelocity,
  stepRunnerState,
  triggerJumpInput,
  WORLD_CONFIG,
} from './mathRunnerLogic';

test('runner survives opening seconds without input', () => {
  let state = createInitialRunnerState(0, 'playing');
  for (let i = 0; i < 60; i++) {
    state = stepRunnerState(state, 1 / 60, () => 0.5);
  }
  assert.equal(state.phase, 'playing');
  assert.ok(state.distance > 0);
});

test('jump lifts player above ground and variable jump cut reduces ascent', () => {
  let state = createInitialRunnerState(0, 'playing');
  state = triggerJumpInput(state);
  state = stepRunnerState(state, 1 / 60, () => 0.5);
  assert.equal(state.isGrounded, false);
  assert.ok(state.playerY > 0);
  const fullVy = state.playerVy;
  const cut = cutJumpVelocity(state);
  assert.ok(cut.playerVy < fullVy);
});

test('collision with ground obstacle transitions to gameover and preserves bestScore', () => {
  let state = createInitialRunnerState(20, 'playing');
  state = {
    ...state,
    distance: 900,
    obstacles: [
      {
        id: 99,
        x: WORLD_CONFIG.playerX + 4,
        width: 30,
        height: 44,
        kind: 'integral',
        symbol: '∫',
      },
    ],
  };
  const next = stepRunnerState(state, 0.016, () => 0.5);
  assert.equal(next.phase, 'gameover');
  assert.ok(next.bestScore >= next.score);
});
