import { MAP_SIZES } from './mapSizes.js'
import { createUnit } from './units/unitFactory.js'
import { camera } from './camera.js'
import { CLIMATE_TYPES } from './world/climateTypes.js'
import { generateStartingPosition } from './world/startingPositions.js'
import { RESOURCE_TYPES } from './world/resourceTypes.js'
import { WORLD_SETTINGS } from './world/worldSettings.js'
import { getMovementCost } from './world/movement.js'
import { getUnitAt } from './units/unitUtils.js'

const currentMapSize = MAP_SIZES.small

// const RESOURCE_CHANCE = 0.08

export const world = {
  width: currentMapSize.width,
  height: currentMapSize.height,

  tileSize: 32,

  tiles: [],

  landMap: [],

  moistureMap: [],

  units: [],

  cities: [],

  getPixelWidth() {
    return this.width * world.tileSize
  },

  getPixelHeight() {
    return this.height * world.tileSize
  },

  getLatitude(y) {
    return y / (this.height - 1)
  },

  getClimate(y) {
    const latitude = this.getLatitude(y)

    const distanceFromEquator = Math.abs(latitude - 0.5) * 2

    if (distanceFromEquator > 0.9) {
      return 'polar'
    }

    if (distanceFromEquator > 0.7) {
      return 'subpolar'
    }

    if (distanceFromEquator > 0.3) {
      return 'temperate'
    }

    return 'tropical'
  },

  getTerrainType(x, y) {
    const climate = this.getClimate(y)

    const isLand = this.landMap[y][x]

    const moisture = this.moistureMap[y][x]

    if (!isLand) {
      return 'water'
    }

    switch (climate) {
      case 'polar':
        return 'snow'

      case 'subpolar':
        if (moisture > 0.6) {
          return 'forest'
        }

        return 'tundra'

      case 'temperate':
        if (moisture > 0.6) {
          return 'forest'
        }

        return 'grass'

      case 'tropical':
        if (moisture < 0.25) {
          return 'desert'
        }

        if (moisture > 0.6) {
          return 'forest'
        }

        return 'grass'
    }
  },

  getElevationType() {
    const random = Math.random()

    if (random < 0.08) {
      return 'mountain'
    }

    if (random < 0.25) {
      return 'hill'
    }

    return 'flat'
  },

  generateTerrain() {
    this.tiles = []

    for (let y = 0; y < this.height; y++) {
      const row = []

      for (let x = 0; x < this.width; x++) {
        const terrain = this.getTerrainType(x, y)

        const elevation = terrain === 'water' ? 'flat' : this.getElevationType()

        row.push({
          x,
          y,

          terrain,
          elevation,

          owner: null,

          resource: null,

          improvement: null,
        })
      }

      this.tiles.push(row)
    }
  },

  generateLandMap() {
    this.landMap = []

    for (let y = 0; y < this.height; y++) {
      const row = []

      for (let x = 0; x < this.width; x++) {
        row.push(Math.random() > 0.45)
      }

      this.landMap.push(row)
    }
  },

  smoothLandMap() {
    const newLandMap = []

    for (let y = 0; y < this.height; y++) {
      const row = []

      for (let x = 0; x < this.width; x++) {
        const landNeighbors = this.countLandNeighbors(x, y)

        if (landNeighbors >= 5) {
          row.push(true)
        } else {
          row.push(false)
        }
      }

      newLandMap.push(row)
    }

    this.landMap = newLandMap
  },

  generateMoistureMap() {
    this.moistureMap = []

    for (let y = 0; y < this.height; y++) {
      const row = []

      for (let x = 0; x < this.width; x++) {
        row.push(Math.random())
      }

      this.moistureMap.push(row)
    }

    this.smoothMoistureMap()
  },

  smoothMoistureMap() {
    const newMoistureMap = []

    for (let y = 0; y < this.height; y++) {
      const row = []

      for (let x = 0; x < this.width; x++) {
        let total = 0
        let count = 0

        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            let nx = x + dx
            let ny = y + dy

            if (nx < 0) {
              nx = this.width - 1
            }

            if (nx >= this.width) {
              nx = 0
            }

            if (ny < 0 || ny >= this.height) {
              continue
            }

            total += this.moistureMap[ny][nx]
            count++
          }
        }

        row.push(total / count)
      }

      newMoistureMap.push(row)
    }

    this.moistureMap = newMoistureMap
  },

  countLandNeighbors(x, y) {
    let count = 0

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) {
          continue
        }

        let nx = x + dx
        let ny = y + dy

        // World wrapping по X
        if (nx < 0) {
          nx = this.width - 1
        }

        if (nx >= this.width) {
          nx = 0
        }

        if (ny < 0 || ny >= this.height) {
          continue
        }

        if (this.landMap[ny][nx]) {
          count++
        }
      }
    }

    return count
  },

  generateUnits() {
    this.units = []

    const start = generateStartingPosition(this)

    this.units.push(createUnit('settler', start.x, start.y, 1))

    this.units.push(
      createUnit('warrior', (start.x + 1) % this.width, start.y, 1),
    )

    this.units.push(
      createUnit('archer', (start.x + 2) % this.width, start.y, 1),
    )

    this.createTestEnemyUnits()
  },

  createTestEnemyUnits() {
    let created = 0

    while (created < 2) {
      const x = Math.floor(Math.random() * this.width)
      const y = Math.floor(Math.random() * this.height)

      const tile = this.tiles[y][x]

      if (!Number.isFinite(getMovementCost(tile))) {
        continue
      }

      if (getUnitAt(x, y)) {
        continue
      }

      this.units.push(createUnit('warrior', x, y, 2))

      created++
    }
  },

  generateResources() {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const tile = this.tiles[y][x]

        if (Math.random() > WORLD_SETTINGS.resourceChance) {
          continue
        }

        const possibleResources = []

        for (const resourceId in RESOURCE_TYPES) {
          const resource = RESOURCE_TYPES[resourceId]

          const validTerrain = resource.terrains.includes(tile.terrain)

          const validElevation = resource.elevations.includes(tile.elevation)

          if (validTerrain && validElevation) {
            possibleResources.push(resourceId)
          }
        }

        if (possibleResources.length === 0) {
          continue
        }

        const randomIndex = Math.floor(Math.random() * possibleResources.length)

        tile.resource = possibleResources[randomIndex]
      }
    }
  },

  generate() {
    this.generateLandMap()

    this.smoothLandMap()

    this.generateMoistureMap()

    this.generateTerrain()

    this.generateResources()

    this.generateUnits()

    console.log('World generated')
    console.log(this.tiles)
  },
}
