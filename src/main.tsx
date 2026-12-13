import { createRoot } from 'react-dom/client'
import { launch } from './engine/game'
import { restore } from './net/session'
import { setup } from './systems/audio'
import { HUD } from './ui/HUD'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/nunito/latin-900.css'
import './ui/game.css'
const canvas = document.createElement('canvas')
canvas.id = 'world'
document.body.prepend(canvas)
setup()
const root = document.getElementById('root')
if (!root) throw new Error('Não foi possível encontrar a tela do jogo')
createRoot(root).render(<HUD />)
void restore()
try {
  launch(canvas)
} catch (error) {
  console.error(error)
  document.body.innerHTML =
    '<p style="font:20px Nunito;padding:40px;color:white">Não foi possível iniciar o mundo 3D. Confira se a aceleração gráfica e o WebGL 2 estão ativos no navegador.</p>'
}
if (
  import.meta.env.PROD &&
  location.protocol !== 'file:' &&
  'serviceWorker' in navigator
)
  window.addEventListener('load', () =>
    navigator.serviceWorker.register('./sw.js').catch(console.warn),
  )
