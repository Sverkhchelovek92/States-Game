import { world } from '../world.js'

export function canBuildFarm(worker) {
  if (!worker) {
    return false
  }

  if (worker.type !== 'worker') {
    return false
  }

  const tile = world.tiles[worker.y]?.[worker.x]

  if (!tile) {
    return false
  }

  if (tile.owner !== worker.owner) {
    return false
  }

  if (tile.improvement !== null) {
    return false
  }

  return tile.terrain === 'grass'
}

export function buildFarm(worker) {
  if (!canBuildFarm(worker)) {
    return false
  }

  const tile = world.tiles[worker.y][worker.x]

  tile.improvement = 'farm'

  return true
}
