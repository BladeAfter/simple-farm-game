import { places, recipes, goods } from '../systems/ranch'
import { act, now, set, useGame } from '../net/session'
import { names, duration } from '../systems/crops'
import { Icon } from './Art'
export function Ranch() {
  const { farm: f, place } = useGame(),
    job = f.ranch[place]
  const go = (place: number) => set({ place, toast: '' })
  return (
    <>
      <nav className="pens">
        {places.map((label, i) => (
          <button key={i} aria-pressed={place === i} onClick={() => go(i)}>
            {label}
            {(f.ranch[i]?.at ?? Infinity) <= now() ? ' ✓' : ''}
          </button>
        ))}
      </nav>
      <p>
        {
          [
            'Alimente as vacas para tirar leite.',
            'Os porcos farejam trufas depois de comer.',
            'Alimente as cabras para tirar leite.',
            'Cada mistura rende dois sacos de ração.',
            'Transforme o leite em laticínios.',
          ][place]
        }
      </p>
      {recipes.map(({ place: p, inputs, qty, time }, id) => {
        if (p !== place || (job && job.id !== id)) return null
        const missing = inputs.some(([i, n]) => f.stock[i] < n)
        const ready = job && job.at <= now()
        return (
          <div className="batch" key={id}>
            <div className="row">
              <Icon name="crop" id={id + 31} />
              <div className="grow">
                {qty} × {goods[id]}
                <small>
                  {job
                    ? 'Em estoque • ' + f.stock[id + 31]
                    : inputs
                        .map(([i, n]) => names[i] + ' ' + f.stock[i] + '/' + n)
                        .join(' · ')}
                </small>
              </div>
              {!job && <small>{duration(time)}</small>}
            </div>
            <button
              className="action"
              disabled={job ? !ready : missing}
              onClick={() => act({ op: job ? 'pickup' : 'work', id })}
            >
              {job
                ? ready
                  ? [
                      'Ordenhar vacas',
                      'Recolher trufa',
                      'Ordenhar cabras',
                      'Recolher ração',
                      'Recolher produto',
                    ][place]
                  : 'Pronto em ' + duration((job.at - now()) / 1000)
                : missing
                  ? 'Faltam ingredientes'
                  : place < 3
                    ? 'Alimentar'
                    : 'Produzir'}
            </button>
          </div>
        )
      })}
      {place < 3 && (
        <button className="row" onClick={() => go(3)}>
          Preparar mais ração →
        </button>
      )}
    </>
  )
}
