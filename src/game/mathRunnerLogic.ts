export type RunnerPhase = 'title' | 'playing' | 'paused' | 'gameover';

export interface Obstacle {
  id: number;
  x: number;
  width: number;
  height: number;
  kind: 'integral' | 'matrix' | 'deadline';
  symbol: string;
}

export interface SigmaPickup {
  id: number;
  x: number;
  y: number;
  radius: number;
  collected: boolean;
}

export interface RunnerState {
  phase: RunnerPhase;
  playerY: number; // height above ground (>= 0)
  playerVy: number;
  isGrounded: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  distance: number;
  sigmaCount: number;
  score: number;
  bestScore: number;
  speed: number;
  spawnTimer: number;
  pickupTimer: number;
  nextEntityId: number;
  obstacles: Obstacle[];
  pickups: SigmaPickup[];
  hitFlashTimer: number;
}

export const WORLD_CONFIG = {
  width: 760,
  height: 280,
  groundY: 224,
  playerX: 88,
  playerWidth: 34,
  playerHeight: 42,
  gravity: 2150,
  jumpVelocity: 740,
  baseSpeed: 295,
  maxSpeed: 640,
  speedRampPerSec: 9,
};

export function createInitialRunnerState(bestScore: number = 0, phase: RunnerPhase = 'title'): RunnerState {
  return {
    phase,
    playerY: 0,
    playerVy: 0,
    isGrounded: true,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    distance: 0,
    sigmaCount: 0,
    score: 0,
    bestScore,
    speed: WORLD_CONFIG.baseSpeed,
    spawnTimer: 1.05,
    pickupTimer: 1.5,
    nextEntityId: 1,
    obstacles: [],
    pickups: [],
    hitFlashTimer: 0,
  };
}

export function triggerJumpInput(state: RunnerState): RunnerState {
  if (state.phase !== 'playing') return state;
  return {
    ...state,
    jumpBufferTimer: 0.12,
  };
}

export function cutJumpVelocity(state: RunnerState): RunnerState {
  if (state.phase !== 'playing') return state;
  if (state.playerVy > 0) {
    return {
      ...state,
      playerVy: state.playerVy * 0.45,
    };
  }
  return state;
}

const OBSTACLE_PRESETS: Array<{ kind: Obstacle['kind']; width: number; height: number; symbol: string }> = [
  { kind: 'integral', width: 28, height: 42, symbol: '∫' },
  { kind: 'matrix', width: 38, height: 34, symbol: '[A]' },
  { kind: 'deadline', width: 32, height: 50, symbol: '∂t' },
];

export function stepRunnerState(
  prev: RunnerState,
  rawDt: number,
  pseudoRandom: () => number = Math.random
): RunnerState {
  if (prev.phase !== 'playing') return prev;

  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  let {
    playerY,
    playerVy,
    isGrounded,
    coyoteTimer,
    jumpBufferTimer,
    distance,
    sigmaCount,
    speed,
    spawnTimer,
    pickupTimer,
    nextEntityId,
    hitFlashTimer,
  } = prev;

  // Ramp speed across play time
  speed = Math.min(WORLD_CONFIG.maxSpeed, speed + WORLD_CONFIG.speedRampPerSec * dt);
  distance += speed * dt;
  hitFlashTimer = Math.max(0, hitFlashTimer - dt);

  // Coyote time & jump buffering
  coyoteTimer = isGrounded ? 0.1 : Math.max(0, coyoteTimer - dt);
  jumpBufferTimer = Math.max(0, jumpBufferTimer - dt);

  if (jumpBufferTimer > 0 && coyoteTimer > 0) {
    playerVy = WORLD_CONFIG.jumpVelocity;
    isGrounded = false;
    coyoteTimer = 0;
    jumpBufferTimer = 0;
  }

  // Integrate vertical physics
  playerVy -= WORLD_CONFIG.gravity * dt;
  playerY += playerVy * dt;
  if (playerY <= 0) {
    playerY = 0;
    playerVy = 0;
    isGrounded = true;
  } else {
    isGrounded = false;
  }

  // Move & cull obstacles
  let obstacles = prev.obstacles
    .map((obs) => ({ ...obs, x: obs.x - speed * dt }))
    .filter((obs) => obs.x + obs.width > -40);

  // Spawn obstacles with fair gap scaling
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    const preset = OBSTACLE_PRESETS[Math.floor(pseudoRandom() * OBSTACLE_PRESETS.length) % OBSTACLE_PRESETS.length];
    obstacles = [
      ...obstacles,
      {
        id: nextEntityId++,
        x: WORLD_CONFIG.width + 24,
        width: preset.width,
        height: preset.height,
        kind: preset.kind,
        symbol: preset.symbol,
      },
    ];
    const minGapTime = Math.max(0.75, 1.35 - (speed - WORLD_CONFIG.baseSpeed) / 700);
    spawnTimer = minGapTime + pseudoRandom() * 0.65;
  }

  // Move & cull pickups
  let pickups = prev.pickups
    .map((p) => ({ ...p, x: p.x - speed * dt }))
    .filter((p) => !p.collected && p.x + p.radius > -20);

  pickupTimer -= dt;
  if (pickupTimer <= 0) {
    pickups = [
      ...pickups,
      {
        id: nextEntityId++,
        x: WORLD_CONFIG.width + 32,
        y: 38 + pseudoRandom() * 68,
        radius: 13,
        collected: false,
      },
    ];
    pickupTimer = 1.6 + pseudoRandom() * 1.1;
  }

  // Player AABB in ground-relative coordinates (y = height above ground)
  const pLeft = WORLD_CONFIG.playerX + 6;
  const pRight = WORLD_CONFIG.playerX + WORLD_CONFIG.playerWidth - 6;
  const pBottom = playerY + 4;
  const pTop = playerY + WORLD_CONFIG.playerHeight - 4;

  // Check Sigma pickups
  for (const p of pickups) {
    const cx = p.x;
    const cy = p.y;
    const closestX = Math.max(pLeft, Math.min(cx, pRight));
    const closestY = Math.max(pBottom, Math.min(cy, pTop));
    const dx = cx - closestX;
    const dy = cy - closestY;
    if (dx * dx + dy * dy <= p.radius * p.radius) {
      p.collected = true;
      sigmaCount += 1;
      hitFlashTimer = 0.14;
    }
  }
  pickups = pickups.filter((p) => !p.collected);

  // Check obstacle collisions (generous fair hitbox inset)
  let collided = false;
  for (const obs of obstacles) {
    const oLeft = obs.x + 4;
    const oRight = obs.x + obs.width - 4;
    const oBottom = 0;
    const oTop = obs.height - 4;
    if (pRight > oLeft && pLeft < oRight && pTop > oBottom && pBottom < oTop) {
      collided = true;
      break;
    }
  }

  const score = Math.floor(distance / 18) + sigmaCount * 25;
  const bestScore = Math.max(prev.bestScore, score);

  if (collided) {
    return {
      ...prev,
      phase: 'gameover',
      playerY,
      playerVy,
      isGrounded,
      coyoteTimer,
      jumpBufferTimer,
      distance,
      sigmaCount,
      score,
      bestScore,
      speed,
      spawnTimer,
      pickupTimer,
      nextEntityId,
      obstacles,
      pickups,
      hitFlashTimer: 0.25,
    };
  }

  return {
    ...prev,
    phase: 'playing',
    playerY,
    playerVy,
    isGrounded,
    coyoteTimer,
    jumpBufferTimer,
    distance,
    sigmaCount,
    score,
    bestScore,
    speed,
    spawnTimer,
    pickupTimer,
    nextEntityId,
    obstacles,
    pickups,
    hitFlashTimer,
  };
}
