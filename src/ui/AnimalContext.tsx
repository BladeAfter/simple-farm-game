import { useRef } from 'react'
import { X, Wheat, PackageCheck, Clock } from 'lucide-react'
import { animalPhase, animalRules, type Species } from '../systems/livestock'
import { act, interactAnimal, now, set, useGame } from '../net/session'
import { controls } from '../engine/game'
import { markerNodes } from '../engine/animal-markers'
import { duration, names } from '../systems/crops'
import { Button } from './Button'
export const penTitles: Record<Species, string> = { cow: 'Curral das vacas', pig: 'Chiqueiro', goat: 'Cercado das cabras', chicken: 'Galinheiro', sheep: 'Cercado das ovelhas' }
export function AnimalContext() {
  const { farm, selectedSpecies: species, selectedAnimal, feedMode, syncing, pasture } = useGame()
  const visited = useRef(new Set<string>())
  const feedAt = (x: number, y: number) => {
    const point = { x, y, isVector2: true } as import('three').Vector2
    const hit = controls.hit(point)
    if (hit.startsWith('animal:')) {
      const id = hit.slice(7)
      if (!visited.current.has(id)) { visited.current.add(id); interactAnimal(id, true) }
    }
  }
  return <>
    {(farm.animals ?? []).filter((a) => a.species === species || (pasture && a.species !== 'chicken')).map((animal) => {
      const phase = animalPhase(animal, now())
      return <Button key={animal.id} className={`animal-label ${phase}`} aria-label={`${animalRules[animal.species].label} ${Number(animal.id.split('-')[1]) + 1}: ${phase === 'hungry' ? 'faminto' : phase === 'ready' ? 'recolher' : 'produzindo'}`}
        disabled={syncing} title={phase === 'hungry' ? 'Selecionar animal' : phase === 'ready' ? 'Recolher produto' : duration((animal.readyAt - now()) / 1000)}
        onClick={() => interactAnimal(animal.id)}
        data-animal-id={animal.id}
        ><span ref={(node) => { const button = node?.parentElement; if (button) markerNodes.set(animal.id, button); else markerNodes.delete(animal.id) }}>{phase === 'hungry' ? <Wheat size={16} /> : phase === 'ready' ? <PackageCheck size={17} /> : <><Clock size={13} />{duration((animal.readyAt - now()) / 1000)}</>}</span></Button>
    })}
    {species && <aside className="animal-context" aria-label={penTitles[species]}>
      <div className="animal-context-heading"><strong>{penTitles[species]}</strong><Button aria-label="Fechar alimentação" title="Fechar" onClick={() => set({ selectedSpecies: null, selectedAnimal: '', feedMode: null })}><X size={18} /></Button></div>
      <div className="animal-context-row">
        <Button className={`feed-token ${feedMode === species ? 'selected' : ''}`} title={names[animalRules[species].feed]} aria-label={`Ração para ${animalRules[species].label}`} aria-pressed={feedMode === species}
          onPointerDown={(e) => { visited.current.clear(); set({ feedMode: species }); e.currentTarget.setPointerCapture(e.pointerId) }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) feedAt(e.clientX, e.clientY) }}
          onPointerUp={(e) => { feedAt(e.clientX, e.clientY) }}
          onClick={() => { set({ feedMode: species }); const animal = farm.animals?.find((a) => a.id === selectedAnimal); if (animal && animalPhase(animal, now()) === 'hungry') act({ op: 'animal-feed', animal: animal.id }) }}>
          <Wheat size={27} /><b>{farm.stock[animalRules[species].feed]}</b>
        </Button>
        <div><strong>{names[animalRules[species].feed]}</strong><small>{animalRules[species].minutes} min · {names[animalRules[species].product]}</small></div>
      </div>
    </aside>}
  </>
}