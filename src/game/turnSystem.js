import { game } from './game.js'
import { world } from '../world.js'
import { processCityGrowth } from '../cities/cityGrowth.js'
import { processCityProduction } from '../cities/cityProduction.js'
import { citySelection } from '../cities/citySelection.js'
import { showCityPanel } from '../cities/cityPanel.js'
import { processWorkerConstruction } from '../units/workerActions.js'

export function endTurn() {
  game.turn++

  for (const unit of world.units) {
    unit.movement = unit.maxMovement
  }

  for (const unit of world.units) {
    processWorkerConstruction(unit)
  }

  for (const city of world.cities) {
    processCityGrowth(city)
    processCityProduction(city)
  }

  if (citySelection.city) {
    showCityPanel()
  }

  console.log(`Turn ${game.turn}`)
}
