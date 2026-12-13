import { recipes, goods } from '../systems/ranch'
import { QUEUE_LIMIT } from '../systems/industry'
import { act, now, useGame } from '../net/session'
import { names, duration } from '../systems/crops'
import { Icon } from './Art'
import { Button } from './Button'
import { PackageCheck, Plus, Clock } from 'lucide-react'
export function Industry() {
  const { farm, place, syncing } = useGame()
  const queue = farm.queues?.[String(place)] ?? []
  return <>
    <div className="industry-queue" aria-label="Fila de produção">
      <strong>Fila · {queue.length}/{QUEUE_LIMIT}</strong>
      {queue.length === 0 && <small>Máquina disponível</small>}
      {queue.map((batch) => <div className="row" key={batch.key}>
        <Icon name="crop" id={31 + batch.recipe} />
        <div className="grow">{goods[batch.recipe]}<small>{batch.startedAt > now() ? 'Na fila' : batch.readyAt > now() ? duration((batch.readyAt - now()) / 1000) : 'Pronto'}</small></div>
        {batch.readyAt <= now() ? <Button title="Recolher produto" aria-label={`Recolher ${goods[batch.recipe]}`} disabled={syncing} onClick={() => act({ op: 'batch-collect', id: batch.recipe })}><PackageCheck /></Button> : <Clock size={18} />}
      </div>)}
    </div>
    {recipes.map((recipe, id) => recipe.place !== place ? null : <div className="row" key={id}>
      <Icon name="crop" id={31 + id} />
      <div className="grow">{recipe.qty} × {goods[id]}<small>{recipe.inputs.map(([i, n]) => `${names[i]} ${farm.stock[i]}/${n}`).join(' · ')}</small><small>{duration(recipe.time)}</small></div>
      <Button title={`Adicionar ${goods[id]} à fila`} aria-label={`Adicionar ${goods[id]}`} disabled={syncing || queue.length >= QUEUE_LIMIT || recipe.inputs.some(([i, n]) => farm.stock[i] < n)} onClick={() => act({ op: 'enqueue', id })}><Plus /></Button>
    </div>)}
  </>
}