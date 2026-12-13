import { useEffect, useState } from 'react'
import {
  CloudRain,
  LockKeyhole,
  Moon,
  Plus,
  RotateCw,
  Settings,
  Volume2,
  VolumeX,
  X,
  LocateFixed,
  Check,
  Copy,
} from 'lucide-react'
import { Icon } from './Art'
import {
  useGame,
  open,
  act,
  set,
  say,
  join,
  leave,
  events,
  now,
  type Panel,
} from '../net/session'
import { crops, duration, names, value } from '../systems/crops'
import { order, level } from '../systems/economy'
import { controls } from '../engine/game'
import { Industry } from './Industry'
import { AnimalContext } from './AnimalContext'
import { Account } from './Account'
import { Button } from './Button'
import { Fence, House } from 'lucide-react'
import { profiles, quality, selectQuality } from '../engine/quality'
import { capacity, stored, costs, sizes } from '../systems/silo'
function Graphics() {
  const q = quality((s) => s.level)
  return (
    <>
      <strong>Qualidade gráfica</strong>
      <nav className="pens">
        {profiles.map((p, i) => (
          <Button
            key={i}
            aria-pressed={i === q}
            onClick={() => selectQuality(i)}
          >
            {p.name}
          </Button>
        ))}
      </nav>
      <p>
        <small>{profiles[q].info}</small>
      </p>
    </>
  )
}
const titles = {
  industry: 'Produção',
  home: 'Vale do Sol',
  barn: 'Celeiro',
  silo: 'Silo',
  mill: 'Moinho',
  coop: 'Galinheiro',
  seeds: 'Escolha a semente',
  expand: 'Ampliar a lavoura',
  orders: 'Encomendas',
  settings: 'Ajustes',
  friends: 'Minha conta',
}
const money = (n: number) => n.toLocaleString('pt-BR')
function Coin({ n }: { n: number }) {
  return (
    <span className="money">
      <Icon name="coin" />
      {money(n)}
    </span>
  )
}
function Content({ panel }: { panel: NonNullable<Panel> }) {
  const { farm: f, mute, room } = useGame(),
    { id, qty, coins } = order(f),
    lv = level(f.xp)
  switch (panel) {
    case 'industry':
      return <Industry />
    case 'home':
      return (
        <>
          <p>
            Nível {lv} • {f.xp % 100} / 100 XP
            <br />
            {f.expanded ? 36 : 24} terrenos • {f.orders} entregas
          </p>
          <p>
            Arraste o chão para explorar. Use a roda do mouse ou dois dedos para
            aproximar e girar. No computador, gire com o botão direito.
          </p>
          <p>
            Toque em uma planta madura para colher. Para trabalhar em vários
            terrenos, selecione Plantar ou Colher e deslize o dedo.
          </p>
          <Button
            className="action"
            onClick={() => {
              open(null)
              events.focus()
            }}
          >
            Voltar à lavoura
          </Button>
        </>
      )
    case 'settings':
      return (
        <>
          <Graphics />
          <Button className="row" onClick={() => set({ mute: !mute })}>
            {mute ? <VolumeX /> : <Volume2 />} Sons{' '}
            {mute ? 'desativados' : 'ativados'}
          </Button>
          <Button className="row" onClick={() => open('home')}>
            Como jogar
          </Button>
          <p>
            {room
              ? 'Progresso compartilhado com a sala'
              : 'Salvamento automático neste navegador'}
          </p>
          <small>Harvest Kingdom • 0.3</small>
        </>
      )
    case 'orders':
      return (
        <>
          <p>Entrega para a feira do vale</p>
          <div className="row">
            <Icon name="crop" id={id} />
            <div className="grow">
              {names[id]}
              <small>
                {f.stock[id]} de {qty} em estoque
              </small>
            </div>
            <Coin n={coins} />
          </div>
          <Button
            className="action"
            disabled={f.stock[id] < qty}
            onClick={() => act({ op: 'deliver' })}
          >
            Entregar • +24 XP
          </Button>
        </>
      )
    case 'expand':
      return (
        <>
          <p>Libere mais 12 terrenos para plantar. Requer nível 2.</p>
          <Button
            className="action"
            disabled={lv < 2 || f.coins < 500}
            onClick={() => act({ op: 'expand' })}
          >
            Ampliar por <Coin n={500} />
          </Button>
        </>
      )
    case 'friends':
      return <Account />
    case 'seeds':
      return (
        <div className="list">
          {crops.map((c, id) => (
            <Button
              key={c.name}
              disabled={lv < c.level || f.coins < c.cost}
              className="row"
              onClick={() => {
                set({ seed: id, tool: 'plant', panel: null })
                say('Deslize pelos terrenos vazios')
              }}
            >
              <Icon name="crop" id={id} />
              <div className="grow">
                {c.name}
                <small>
                  {duration(c.seconds)} • {c.yield} un. • +{c.xp} XP
                </small>
              </div>
              {lv < c.level ? (
                <span className="money">
                  <LockKeyhole size={14} /> Nv. {c.level}
                </span>
              ) : (
                <Coin n={c.cost} />
              )}
            </Button>
          ))}
        </div>
      )
    case 'silo':
    case 'barn':
      return (
        <>
          <strong>Silo • Nível {f.silo} de 5</strong>
          <progress
            style={{ width: '100%', accentColor: '#699e24' }}
            value={stored(f)}
            max={capacity(f)}
          />
          <p>
            {stored(f)} / {capacity(f)} unidades de colheita
          </p>
          {f.silo < 5 && (
            <Button
              className="action"
              disabled={f.coins < costs[f.silo - 1]}
              onClick={() => act({ op: 'upgrade', id: f.silo })}
            >
              Ampliar para {sizes[f.silo]} • <Coin n={costs[f.silo - 1]} />
            </Button>
          )}
          <p>
            {f.stock.some(Boolean)
              ? 'Toque no preço para vender o lote.'
              : 'Seu estoque está vazio. Colha algo na lavoura!'}
          </p>
          {f.stock.map(
            (n, i) =>
              n > 0 && (
                <div key={i} className="row">
                  <Icon name="crop" id={i} />
                  <div className="grow">
                    {names[i]}{' '}
                    <small>
                      {n} un. • {value(i)} moedas cada
                    </small>
                  </div>
                  <Button
                    className="action"
                    onClick={() => act({ op: 'sell', id: i, qty: n })}
                  >
                    <Coin n={n * value(i)} />
                  </Button>
                </div>
              ),
          )}
          <Button className="action" onClick={() => open('mill')}>
            Produzir no moinho
          </Button>
        </>
      )
    case 'coop':
      return null
    case 'mill':
      return f.job ? (
        <>
          <div className="row">
            <Icon name="crop" id={f.job.id} />
            {names[f.job.id]}
          </div>
          <Button
            className="action"
            disabled={now() < f.job.at}
            onClick={() => act({ op: 'collect' })}
          >
            {now() < f.job.at
              ? 'Pronto em ' + duration((f.job.at - now()) / 1000)
              : 'Recolher produto'}
          </Button>
        </>
      ) : (
        <>
          <p>
            Escolha uma receita para produzir com duas unidades da colheita.
          </p>
          {crops.map(
            (c, i) =>
              (lv >= c.level || f.stock[i] >= 2) && (
                <Button
                  key={i}
                  className="row"
                  disabled={f.stock[i] < 2}
                  onClick={() => act({ op: 'make', id: i })}
                >
                  <Icon name="crop" id={i + 15} />
                  <div className="grow">
                    {c.product}
                    <small>
                      {c.name} • {f.stock[i]} / 2
                    </small>
                  </div>
                  {duration(15 + i * 5)}
                </Button>
              ),
          )}
        </>
      )
  }
}
function farmReady(jobs: ({ at: number } | null)[]) {
  return jobs.filter((j) => j && j.at <= now()).length
}
export function HUD() {
  const pasture = useGame((s) => s.pasture)
  const {
    farm: f,
    tool,
    seed,
    toast,
    panel,
    peers,
    hour,
    rain,
    room,
  } = useGame()
  const requested = order(f),
    done = f.stock[requested.id] >= requested.qty
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') set({ panel: null, tool: 'auto', selectedSpecies: null, feedMode: null })
    }
    if (location.pathname === '/reset-password' || location.hash.includes('type=recovery')) open('friends')
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  return (
    <>
      <AnimalContext />
      <div className="top">
        <Button
          className="profile"
          onClick={() => open('home')}
          aria-label="Minha fazenda"
        >
          <div className="portrait">
            <Icon name="hat" />
            <div className="level">
              <Icon name="star" />
              <b>{level(f.xp)}</b>
            </div>
          </div>
          <div className="name">
            {room ? 'Cooperativa' : 'Vale do Sol'}
            <div className="xp">
              <span style={{ width: (f.xp % 100) + '%' }} />
              <b>{f.xp % 100} / 100</b>
            </div>
          </div>
        </Button>
        <div className="resources">
          <div className="weather">
            {rain ? (
              <CloudRain />
            ) : hour > 18 || hour < 6 ? (
              <Moon />
            ) : (
              <Icon name="sun" />
            )}
            {String(Math.floor(hour)).padStart(2, '0')}:
            {String(Math.floor((hour % 1) * 60)).padStart(2, '0')}
          </div>
          <Button
            className="cash"
            onClick={() => open('silo')}
            aria-label="Vender produtos"
          >
            <Coin n={f.coins} />
            <Plus size={23} />
          </Button>
          <Button
            className="circle"
            aria-label="Ajustes"
            onClick={() => open('settings')}
          >
            <Settings />
          </Button>
        </div>
      </div>
      <div className="rancho">
        <Button
          className="circle"
          onClick={() => (pasture ? events.focus() : controls.ranch())}
        >
          {pasture ? <House /> : <Fence />}
          {pasture ? 'Lavoura' : 'Animais'}
        </Button>
      </div>
      <div className="side">
        <Button
          aria-label="Girar"
          className="circle"
          onClick={() => (controls.rotation += Math.PI / 4)}
        >
          <RotateCw />
        </Button>
        <Button
          className="circle"
          aria-label="Centralizar"
          onClick={() => events.focus()}
        >
          <LocateFixed />
        </Button>
      </div>
      <div className="bottom">
        <Button className="corner" onClick={() => open('orders')}>
          <Icon name="board" />
          <span>Pedidos</span>
          {done && (
            <b>
              <Check size={16} />
            </b>
          )}
        </Button>
        <div className="tools">
          <Button
            className={tool === 'auto' ? 'active' : ''}
            onClick={() => set({ tool: 'auto' })}
          >
            <Icon name="glove" />
            Mover
          </Button>
          <Button
            className={tool === 'plant' ? 'active' : ''}
            onClick={() => open('seeds')}
          >
            {tool === 'plant' ? (
              <Icon name="crop" id={seed} />
            ) : (
              <Icon name="plant" />
            )}
            Plantar
          </Button>
          <Button
            className={tool === 'harvest' ? 'active' : ''}
            onClick={() => {
              set({ tool: 'harvest' })
              say('Deslize sobre as plantas maduras')
            }}
          >
            <Icon name="sickle" />
            Colher
          </Button>
          <Button onClick={() => open('silo')}>
            <Icon name="bag" />
            Estoque
          </Button>
        </div>
        <Button className="corner" onClick={() => open('friends')}>
          <Icon name="friends" />
          <span>Conta</span>
          {!!peers && <b>{peers}</b>}
        </Button>
      </div>
      {panel && (
        <div
          className={panel === 'industry' ? 'shade industry-shade' : 'shade'}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) open(null)
          }}
        >
          <section role="dialog" aria-label={panel === 'industry' ? (useGame.getState().place === 3 ? 'Fábrica de ração' : 'Queijaria') : titles[panel]}>
            <header>
              {panel === 'industry' ? (useGame.getState().place === 3 ? 'Fábrica de ração' : 'Queijaria') : titles[panel]}
              <Button
                className="close"
                aria-label="Fechar"
                onClick={() => open(null)}
              >
                <X />
              </Button>
            </header>
            <main>
              <Content panel={panel} />
            </main>
          </section>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </>
  )
}
