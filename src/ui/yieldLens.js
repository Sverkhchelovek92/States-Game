let enabled = false

const button = document.getElementById('yield-lens-button')

export function toggleYieldLens() {
  enabled = !enabled

  button.textContent = enabled ? 'Yields ✓' : 'Yields'

  button.classList.toggle('active', enabled)
}

export function isYieldLensEnabled() {
  return enabled
}

button.addEventListener('click', toggleYieldLens)
