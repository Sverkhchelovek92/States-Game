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

  worker.building = {
    type: 'farm',
    progress: 0,
    cost: 3,
    x: worker.x,
    y: worker.y,
  }

  console.log(
    `Worker started building a farm (${worker.building.progress} / ${worker.building.cost})`,
  )

  return true
}

export function processWorkerConstruction(worker) {
  if (!worker.building) {
    return
  }

  if (worker.x !== worker.building.x || worker.y !== worker.building.y) {
    return
  }

  worker.building.progress += 1

  console.log(
    `Worker building ${worker.building.type}: ` +
      `${worker.building.progress} / ${worker.building.cost}`,
  )

  if (worker.building.progress < worker.building.cost) {
    return
  }

  const tile = world.tiles[worker.y]?.[worker.x]

  if (!tile) {
    worker.building = null
    return
  }

  if (worker.building.type === 'farm') {
    tile.improvement = 'farm'
  }

  console.log(`Worker completed ${worker.building.type}`)

  worker.building = null
}
