import { unitSelection } from './unitSelection.js'
import { UNIT_TYPES } from './unitTypes.js'
import { buildFarm } from './workerActions.js'

const panel = document.getElementById('unit-panel')

const unitName = document.getElementById('unit-name')
const unitMovement = document.getElementById('unit-movement')
const unitHealth = document.getElementById('unit-health')

const unitBuilding = document.getElementById('unit-building')
const unitBuildingName = document.getElementById('unit-building-name')
const unitBuildingProgress = document.getElementById('unit-building-progress')
const unitBuildingStatus = document.getElementById('unit-building-status')

const actionsButton = document.getElementById('unit-actions-button')
const actionsPanel = document.getElementById('unit-actions')

export function showUnitPanel() {
  const unit = unitSelection.unit

  if (!unit) {
    return
  }

  unitName.textContent = UNIT_TYPES[unit.type].name
  unitMovement.textContent = `${unit.movement} / ${unit.maxMovement}`

  unitHealth.textContent = `${unit.health} / ${unit.maxHealth}`

  if (unit.building) {
    unitBuilding.classList.remove('hidden')

    unitBuildingName.textContent = unit.building.type
    unitBuildingProgress.textContent = `${unit.building.progress} / ${unit.building.cost}`

    const isPaused = unit.x !== unit.building.x || unit.y !== unit.building.y

    unitBuildingStatus.textContent = isPaused ? 'Paused' : 'Building'
  } else {
    unitBuilding.classList.add('hidden')
  }

  renderUnitActions(unit)
  actionsPanel.classList.add('hidden')

  panel.classList.remove('hidden')
}

export function hideUnitPanel() {
  panel.classList.add('hidden')
}

actionsButton.addEventListener('click', () => {
  actionsPanel.classList.toggle('hidden')
})

function renderUnitActions(unit) {
  actionsPanel.innerHTML = ''

  if (unit.type === 'worker') {
    const buildFarmButton = document.createElement('button')

    actionsPanel.appendChild(buildFarmButton)

    buildFarmButton.textContent = 'Build Farm'

    buildFarmButton.addEventListener('click', () => {
      buildFarm(unit)
    })

    // actionsPanel.appendChild(buildFarmButton)
  }
}
