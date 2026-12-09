import { camera } from '../camera.js'

const slider = document.getElementById('zoom-slider')

slider.addEventListener('input', () => {
  camera.zoom = Number(slider.value)
})
