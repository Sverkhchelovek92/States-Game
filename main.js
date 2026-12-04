import { engine } from './src/engine.js'

import { world } from './src/world.js'

import {
  toggleYieldLens,
  isYieldLensEnabled,
} from './src/render/worldRenderer.js'

const yieldLensButton = document.getElementById('yield-lens-button')

yieldLensButton.addEventListener('click', () => {
  toggleYieldLens()

  const enabled = isYieldLensEnabled()

  yieldLensButton.textContent = enabled ? 'Yields ✓' : 'Yields'

  yieldLensButton.classList.toggle('active', enabled)
})

world.generate()

engine.init()
