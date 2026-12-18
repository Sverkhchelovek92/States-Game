import { world } from '../world.js'
import { camera } from '../camera.js'
import { hover } from '../input/hover.js'
import { selection } from '../input/selection.js'
import { unitSelection } from '../units/unitSelection.js'
import { UNIT_TYPES } from '../units/unitTypes.js'
import { TERRAIN_TYPES } from '../world/terrainTypes.js'
import { RESOURCE_TYPES } from '../world/resourceTypes.js'
import { getAvailableMoves } from '../units/unitMovement.js'
import { movementState } from '../units/unitMovement.js'
import { isTileVisible } from '../world/visibility.js'
import { getCityTerritory } from '../cities/cityTerritory.js'
import { getCityWorkedTiles } from '../cities/cityGrowth.js'
import { isYieldLensEnabled } from '../ui/yieldLens.js'

export function renderWorld(ctx) {
  drawTiles(ctx)
  drawImprovements(ctx)

  drawElevation(ctx)

  drawResources(ctx)

  drawAvailableMoves(ctx)
  drawPath(ctx)

  drawHover(ctx)
  drawSelection(ctx)

  drawYieldLens(ctx)

  drawUnits(ctx)
  drawCities(ctx)
  drawCityTerritories(ctx)
  drawWorkedTiles(ctx)

  drawSelectedUnit(ctx)
  drawFogOfWar(ctx)
}

function getScreenPosition(worldX, worldY) {
  return {
    x: (worldX - camera.x) * camera.zoom,
    y: (worldY - camera.y) * camera.zoom,
  }
}

function drawTiles(ctx) {
  const mapPixelWidth = world.getPixelWidth()

  for (let y = 0; y < world.height; y++) {
    for (let x = 0; x < world.width; x++) {
      const tile = world.tiles[y][x]

      const worldX = x * world.tileSize
      const worldY = y * world.tileSize

      for (const offset of [-1, 0, 1]) {
        const screenX =
          (worldX + offset * mapPixelWidth - camera.x) * camera.zoom

        const screenY = (worldY - camera.y) * camera.zoom

        const tileSize = world.tileSize * camera.zoom

        const terrain = TERRAIN_TYPES[tile.terrain]

        ctx.fillStyle = terrain.color

        ctx.fillRect(screenX, screenY, tileSize, tileSize)

        ctx.strokeStyle = '#111'

        ctx.strokeRect(screenX, screenY, tileSize, tileSize)
      }
    }
  }
}

function drawImprovements(ctx) {
  const mapPixelWidth = world.getPixelWidth()

  ctx.save()

  for (let y = 0; y < world.height; y++) {
    for (let x = 0; x < world.width; x++) {
      const tile = world.tiles[y][x]

      if (tile.improvement !== 'farm') {
        continue
      }

      const worldX = x * world.tileSize
      const worldY = y * world.tileSize
      const tileSize = world.tileSize * camera.zoom

      for (const offset of [-1, 0, 1]) {
        const position = getScreenPosition(
          worldX + offset * mapPixelWidth,
          worldY,
        )

        ctx.save()

        ctx.beginPath()
        ctx.rect(position.x, position.y, tileSize, tileSize)
        ctx.clip()

        ctx.strokeStyle = 'rgba(80, 50, 20, 0.7)'
        ctx.lineWidth = 2 * camera.zoom

        const spacing = 10 * camera.zoom

        for (
          let lineX = position.x - tileSize;
          lineX < position.x + tileSize * 2;
          lineX += spacing
        ) {
          ctx.beginPath()
          ctx.moveTo(lineX, position.y)
          ctx.lineTo(lineX + tileSize, position.y + tileSize)
          ctx.stroke()
        }

        ctx.restore()
      }
    }
  }

  ctx.restore()
}

function worldToScreen(worldX, worldY) {
  return {
    x: (worldX - camera.x) * camera.zoom,
    y: (worldY - camera.y) * camera.zoom,
  }
}

function drawElevation(ctx) {
  const mapPixelWidth = world.getPixelWidth()

  ctx.save()

  ctx.fillStyle = '#222'
  ctx.font = `${18 * camera.zoom}px Arial`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  for (let y = 0; y < world.height; y++) {
    for (let x = 0; x < world.width; x++) {
      const tile = world.tiles[y][x]

      if (tile.elevation === 'flat') {
        continue
      }

      const worldX = x * world.tileSize
      const worldY = y * world.tileSize

      for (const offset of [-1, 0, 1]) {
        const position = getScreenPosition(
          worldX + offset * mapPixelWidth,
          worldY,
        )

        let symbol = ''

        if (tile.elevation === 'hill') {
          symbol = '▲'
        }

        if (tile.elevation === 'mountain') {
          symbol = '⛰'
        }

        ctx.fillText(
          symbol,
          position.x + (world.tileSize * camera.zoom) / 2,
          position.y + (world.tileSize * camera.zoom) / 2,
        )
      }
    }
  }

  ctx.restore()
}

function drawResources(ctx) {
  const mapPixelWidth = world.getPixelWidth()

  ctx.save()

  ctx.font = `${14 * camera.zoom}px Arial`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  for (let y = 0; y < world.height; y++) {
    for (let x = 0; x < world.width; x++) {
      const tile = world.tiles[y][x]

      if (!tile.resource) {
        continue
      }

      const resource = RESOURCE_TYPES[tile.resource]

      ctx.fillStyle = resource.color

      const worldX = x * world.tileSize
      const worldY = y * world.tileSize

      for (const offset of [-1, 0, 1]) {
        const position = getScreenPosition(
          worldX + offset * mapPixelWidth,
          worldY,
        )

        ctx.fillText(
          resource.symbol,
          position.x + (world.tileSize * camera.zoom) / 2,
          position.y + (world.tileSize * camera.zoom) / 2,
        )
      }
    }
  }

  ctx.restore()
}

function drawAvailableMoves(ctx) {
  if (!unitSelection.unit) {
    return
  }

  const moves = getAvailableMoves(unitSelection.unit)
  const mapPixelWidth = world.getPixelWidth()

  ctx.save()

  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'

  for (const move of moves) {
    const worldX = move.x * world.tileSize
    const worldY = move.y * world.tileSize

    for (const offset of [-1, 0, 1]) {
      const position = getScreenPosition(
        worldX + offset * mapPixelWidth,
        worldY,
      )

      ctx.fillRect(
        position.x,
        position.y,
        world.tileSize * camera.zoom,
        world.tileSize * camera.zoom,
      )
    }
  }

  ctx.restore()
}

function drawPath(ctx) {
  if (!movementState.path) {
    return
  }

  const mapPixelWidth = world.getPixelWidth()

  ctx.save()

  ctx.fillStyle = 'rgba(255, 255, 0, 0.35)'

  for (const tile of movementState.path) {
    const worldX = tile.x * world.tileSize
    const worldY = tile.y * world.tileSize

    for (const offset of [-1, 0, 1]) {
      const position = getScreenPosition(
        worldX + offset * mapPixelWidth,
        worldY,
      )

      ctx.fillRect(
        position.x,
        position.y,
        world.tileSize * camera.zoom,
        world.tileSize * camera.zoom,
      )
    }
  }

  ctx.restore()
}

function drawHover(ctx) {
  if (!hover.tile) {
    return
  }

  const mapPixelWidth = world.getPixelWidth()

  const worldX = hover.tileX * world.tileSize
  const worldY = hover.tileY * world.tileSize

  ctx.strokeStyle = '#ffff00'
  ctx.lineWidth = 3 * camera.zoom

  for (const offset of [-1, 0, 1]) {
    const screenX = (worldX + offset * mapPixelWidth - camera.x) * camera.zoom

    const screenY = (worldY - camera.y) * camera.zoom

    ctx.strokeRect(
      screenX,
      screenY,
      world.tileSize * camera.zoom,
      world.tileSize * camera.zoom,
    )
  }
}

function drawSelection(ctx) {
  if (!selection.tile) {
    return
  }

  const mapPixelWidth = world.getPixelWidth()

  const worldX = selection.tileX * world.tileSize
  const worldY = selection.tileY * world.tileSize

  ctx.strokeStyle = '#00ff00'
  ctx.lineWidth = 3

  for (const offset of [-1, 0, 1]) {
    const screenX = worldX + offset * mapPixelWidth - camera.x
    const screenY = worldY - camera.y

    ctx.strokeRect(screenX, screenY, world.tileSize, world.tileSize)
  }
}

function drawUnits(ctx) {
  const mapPixelWidth = world.getPixelWidth()

  for (const unit of world.units) {
    const worldX = unit.x * world.tileSize
    const worldY = unit.y * world.tileSize

    const unitType = UNIT_TYPES[unit.type]

    ctx.fillStyle = unitType.color

    for (const offset of [-1, 0, 1]) {
      const position = getScreenPosition(
        worldX + offset * mapPixelWidth,
        worldY,
      )

      ctx.fillRect(
        position.x + 8 * camera.zoom,
        position.y + 8 * camera.zoom,
        (world.tileSize - 16) * camera.zoom,
        (world.tileSize - 16) * camera.zoom,
      )
    }
  }
}

function drawCities(ctx) {
  const mapPixelWidth = world.getPixelWidth()
  const tileSize = world.tileSize * camera.zoom

  for (const city of world.cities) {
    const worldX = city.x * world.tileSize
    const worldY = city.y * world.tileSize

    for (const offset of [-1, 0, 1]) {
      const position = getScreenPosition(
        worldX + offset * mapPixelWidth,
        worldY,
      )

      ctx.fillStyle = '#d4a017'
      ctx.fillRect(
        position.x + 6 * camera.zoom,
        position.y + 6 * camera.zoom,
        tileSize - 12 * camera.zoom,
        tileSize - 12 * camera.zoom,
      )

      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 2 * camera.zoom

      ctx.strokeRect(
        position.x + 6 * camera.zoom,
        position.y + 6 * camera.zoom,
        tileSize - 12 * camera.zoom,
        tileSize - 12 * camera.zoom,
      )
    }
  }
}

function drawSelectedUnit(ctx) {
  if (!unitSelection.unit) {
    return
  }

  const mapPixelWidth = world.getPixelWidth()

  const unit = unitSelection.unit

  const worldX = unit.x * world.tileSize
  const worldY = unit.y * world.tileSize

  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 3 * camera.zoom

  for (const offset of [-1, 0, 1]) {
    const position = getScreenPosition(worldX + offset * mapPixelWidth, worldY)

    ctx.strokeRect(
      position.x + 4 * camera.zoom,
      position.y + 4 * camera.zoom,
      (world.tileSize - 8) * camera.zoom,
      (world.tileSize - 8) * camera.zoom,
    )
  }
}

function drawFogOfWar(ctx) {
  const mapPixelWidth = world.getPixelWidth()
  const tileSize = world.tileSize * camera.zoom

  ctx.save()

  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)'

  for (let y = 0; y < world.height; y++) {
    for (let x = 0; x < world.width; x++) {
      if (isTileVisible(x, y)) {
        continue
      }

      const worldX = x * world.tileSize
      const worldY = y * world.tileSize

      for (const offset of [-1, 0, 1]) {
        const position = getScreenPosition(
          worldX + offset * mapPixelWidth,
          worldY,
        )

        ctx.fillRect(position.x, position.y, tileSize, tileSize)
      }
    }
  }

  ctx.restore()
}

function drawCityTerritories(ctx) {
  ctx.save()

  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 2 * camera.zoom

  for (const city of world.cities) {
    for (let y = 0; y < world.height; y++) {
      for (let x = 0; x < world.width; x++) {
        const tile = world.tiles[y][x]

        if (tile.owner !== city.id) {
          continue
        }

        drawTerritoryBorder(ctx, x, y, city.id)
      }
    }
  }

  ctx.restore()
}

function drawWorkedTiles(ctx) {
  const mapPixelWidth = world.getPixelWidth()
  const tileSize = world.tileSize * camera.zoom

  for (const city of world.cities) {
    const workedTiles = getCityWorkedTiles(city)

    for (const tile of workedTiles) {
      const worldX = tile.x * world.tileSize
      const worldY = tile.y * world.tileSize

      for (const offset of [-1, 0, 1]) {
        const position = getScreenPosition(
          worldX + offset * mapPixelWidth,
          worldY,
        )

        ctx.strokeStyle = '#ffd700'
        ctx.lineWidth = 3 * camera.zoom

        ctx.strokeRect(
          position.x + 2 * camera.zoom,
          position.y + 2 * camera.zoom,
          tileSize - 4 * camera.zoom,
          tileSize - 4 * camera.zoom,
        )
      }
    }
  }
}

function drawTerritoryBorder(ctx, x, y, cityId) {
  const tileSize = world.tileSize
  const mapPixelWidth = world.getPixelWidth()

  const worldX = x * tileSize
  const worldY = y * tileSize

  for (const offset of [-1, 0, 1]) {
    const position = getScreenPosition(worldX + offset * mapPixelWidth, worldY)

    const screenX = position.x
    const screenY = position.y

    const scaledTileSize = tileSize * camera.zoom

    // Top
    if (!isSameCityTile(x, y - 1, cityId)) {
      ctx.beginPath()
      ctx.moveTo(screenX, screenY)
      ctx.lineTo(screenX + scaledTileSize, screenY)
      ctx.stroke()
    }

    // Bottom
    if (!isSameCityTile(x, y + 1, cityId)) {
      ctx.beginPath()
      ctx.moveTo(screenX, screenY + scaledTileSize)
      ctx.lineTo(screenX + scaledTileSize, screenY + scaledTileSize)
      ctx.stroke()
    }

    // Left
    if (!isSameCityTile(x - 1, y, cityId)) {
      ctx.beginPath()
      ctx.moveTo(screenX, screenY)
      ctx.lineTo(screenX, screenY + scaledTileSize)
      ctx.stroke()
    }

    // Right
    if (!isSameCityTile(x + 1, y, cityId)) {
      ctx.beginPath()
      ctx.moveTo(screenX + scaledTileSize, screenY)
      ctx.lineTo(screenX + scaledTileSize, screenY + scaledTileSize)
      ctx.stroke()
    }
  }
}

function isSameCityTile(x, y, cityId) {
  if (y < 0 || y >= world.height) {
    return false
  }

  const wrappedX = ((x % world.width) + world.width) % world.width

  return world.tiles[y][wrappedX].owner === cityId
}

// Yield Lens

function drawYieldLens(ctx) {
  if (!isYieldLensEnabled()) {
    return
  }

  ctx.save()

  const tileSize = world.tileSize * camera.zoom
  const panelHeight = Math.max(12, 14 * camera.zoom)
  const mapPixelWidth = world.getPixelWidth()

  ctx.font = `${Math.max(9, 10 * camera.zoom)}px Arial`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  for (let y = 0; y < world.height; y++) {
    for (let x = 0; x < world.width; x++) {
      const tile = world.tiles[y][x]
      const terrain = TERRAIN_TYPES[tile.terrain]

      if (!terrain) {
        continue
      }

      let food = terrain.food ?? 0
      const production = terrain.production ?? 0
      const gold = terrain.gold ?? 0
      const knowledge = terrain.knowledge ?? 0

      if (tile.improvement === 'farm') {
        food += 1
      }

      if (food === 0 && production === 0 && gold === 0 && knowledge === 0) {
        continue
      }

      const worldX = x * world.tileSize
      const worldY = y * world.tileSize

      const position = getScreenPosition(worldX, worldY)

      const columnWidth = tileSize / 4

      for (const offset of [
        -mapPixelWidth * camera.zoom,
        0,
        mapPixelWidth * camera.zoom,
      ]) {
        const drawX = position.x + offset

        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)'

        ctx.fillRect(drawX, position.y, tileSize, panelHeight)

        // Yields
        ctx.fillStyle = 'white'

        ctx.fillText(
          food,
          drawX + columnWidth * 0.5,
          position.y + panelHeight / 2,
        )

        ctx.fillText(
          production,
          drawX + columnWidth * 1.5,
          position.y + panelHeight / 2,
        )

        ctx.fillText(
          gold,
          drawX + columnWidth * 2.5,
          position.y + panelHeight / 2,
        )

        ctx.fillText(
          knowledge,
          drawX + columnWidth * 3.5,
          position.y + panelHeight / 2,
        )
      }
    }
  }

  ctx.restore()
}
