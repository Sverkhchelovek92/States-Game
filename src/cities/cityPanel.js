import { citySelection } from './citySelection.js'
import { startCityProduction, getCityProduction } from './cityProduction.js'
import { PRODUCTION_ITEMS } from './productionItems.js'

const panel = document.getElementById('city-panel')
const cityName = document.getElementById('city-name')
const cityPopulation = document.getElementById('city-population')
const cityHealth = document.getElementById('city-health')
const cityOwner = document.getElementById('city-owner')
const closeButton = document.getElementById('city-close')
// const productionItem = document.getElementById('city-production-item')
// const productionProgress = document.getElementById('city-production-progress')
const productionList = document.getElementById('production-list')

export function showCityPanel() {
  const city = citySelection.city

  if (!city) {
    return
  }

  cityName.textContent = city.name
  cityPopulation.textContent = city.population
  cityHealth.textContent = `${city.health} / ${city.maxHealth}`
  cityOwner.textContent = city.owner

  // const item = PRODUCTION_ITEMS[city.productionItem]

  // productionItem.textContent = item?.name || 'None'

  // productionProgress.textContent = item
  //   ? `${city.productionProgress} / ${item.cost}`
  //   : '0 / 0'

  renderProductionList(city)

  panel.classList.remove('hidden')
}

export function hideCityPanel() {
  panel.classList.add('hidden')
}

function renderProductionList(city) {
  productionList.innerHTML = ''

  const units = Object.entries(PRODUCTION_ITEMS).filter(
    ([, item]) => item.type === 'unit',
  )

  const buildings = Object.entries(PRODUCTION_ITEMS).filter(
    ([, item]) => item.type === 'building',
  )

  if (units.length > 0) {
    const unitsHeader = document.createElement('div')
    unitsHeader.className = 'production-section-header'
    unitsHeader.textContent = 'Units'

    productionList.appendChild(unitsHeader)

    for (const [itemType, item] of units) {
      createProductionItem(city, itemType, item)
    }
  }

  if (buildings.length > 0) {
    const buildingsHeader = document.createElement('div')
    buildingsHeader.className = 'production-section-header'
    buildingsHeader.textContent = 'Buildings'

    productionList.appendChild(buildingsHeader)

    for (const [itemType, item] of buildings) {
      createProductionItem(city, itemType, item)
    }
  }
}

function createProductionItem(city, itemType, item) {
  const production = getCityProduction(city)

  const turns = production > 0 ? Math.ceil(item.cost / production) : '∞'

  const button = document.createElement('button')

  button.className = 'production-item'
  button.textContent = `${item.name} — ${turns} turns`

  if (city.productionItem === itemType) {
    button.classList.add('active')
  }

  button.addEventListener('click', () => {
    startCityProduction(city, itemType)
    showCityPanel()
  })

  productionList.appendChild(button)
}

closeButton.addEventListener('click', () => {
  hideCityPanel()
})
