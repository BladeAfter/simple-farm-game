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
import { Ranch } from './Ranch'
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
          <button
            key={i}
            aria-pressed={i === q}
            onClick={() => selectQuality(i)}
          >
            {p.name}
          </button>
        ))}
      </nav>
      <p>
        <small>{profiles[q].info}</small>
      </p>
    </>
  )
}
const titles = {
  ranch: 'Rancho',
  home: 'Vale do Sol',
  barn: 'Celeiro',
  silo: 'Silo',
  mill: 'Moinho',
  coop: 'Galinheiro',
  seeds: 'Escolha a semente',
  expand: 'Ampliar a lavoura',
  orders: 'Encomendas',
  settings: 'Ajustes',
  friends: 'Cooperativa',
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
function Coop() {
  const { room, peers, connecting } = useGame()
  const [code, input] = useState('')
  if (location.protocol === 'file:')
    return (
      <>
        <p>
          Esta edição funciona no modo solo. Para jogar com amigos, abra a
          versão com servidor do projeto.
        </p>
        <p>
          No computador, rode <b>npm ci</b>, <b>npm run build</b> e{' '}
          <b>npm start</b>. Abra o endereço do servidor no navegador.
        </p>
      </>
    )
  return room ? (
    <>
      <p>
        {peers} de 8 participantes • Todos cuidam da mesma fazenda. Guarde o
        código para voltar.
      </p>
      <button
        className="copy"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(room)
            say('Código copiado')
          } catch {
            say('Selecione o código para copiar')
          }
        }}
      >
        <b>{room}</b>
        <Copy size={18} />
      </button>
      <button className="action" onClick={leave}>
        Voltar à fazenda solo
      </button>
    </>
  ) : (
    <>
      <p>
        Crie uma fazenda separada para até 8 pessoas. Quem tiver o código poderá
        plantar, colher e gastar as moedas da sala.
      </p>
      <button className="action" disabled={connecting} onClick={() => join('')}>
        {connecting ? 'Conectando…' : 'Criar fazenda em grupo'}
      </button>
      <div className="row">
        <input
          value={code}
          onChange={(e) => input(e.target.value.trim().toLowerCase())}
          maxLength={16}
          placeholder="Código da sala"
          aria-label="Código da sala"
        />
        <button
          className="action"
          disabled={connecting || code.length !== 16}
          onClick={() => join(code)}
        >
          Entrar
        </button>
      </div>
    </>
  )
}
function Content({ panel }: { panel: NonNullable<Panel> }) {
  const { farm: f, mute, room } = useGame(),
    { id, qty, coins } = order(f),
    lv = level(f.xp)
  switch (panel) {
    case 'ranch':
      return <Ranch />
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
          <button
            className="action"
            onClick={() => {
              open(null)
              events.focus()
            }}
          >
            Voltar à lavoura
          </button>
        </>
      )
    case 'settings':
      return (
        <>
          <Graphics />
          <button className="row" onClick={() => set({ mute: !mute })}>
            {mute ? <VolumeX /> : <Volume2 />} Sons{' '}
            {mute ? 'desativados' : 'ativados'}
          </button>
          <button className="row" onClick={() => open('home')}>
            Como jogar
          </button>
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
          <button
            className="action"
            disabled={f.stock[id] < qty}
            onClick={() => act({ op: 'deliver' })}
          >
            Entregar • +24 XP
          </button>
        </>
      )
    case 'expand':
      return (
        <>
          <p>Libere mais 12 terrenos para plantar. Requer nível 2.</p>
          <button
            className="action"
            disabled={lv < 2 || f.coins < 500}
            onClick={() => act({ op: 'expand' })}
          >
            Ampliar por <Coin n={500} />
          </button>
        </>
      )
    case 'friends':
      return <Coop />
    case 'seeds':
      return (
        <div className="list">
          {crops.map((c, id) => (
            <button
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
            </button>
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
            <button
              className="action"
              disabled={f.coins < costs[f.silo - 1]}
              onClick={() => act({ op: 'upgrade', id: f.silo })}
            >
              Ampliar para {sizes[f.silo]} • <Coin n={costs[f.silo - 1]} />
            </button>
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
                  <button
                    className="action"
                    onClick={() => act({ op: 'sell', id: i, qty: n })}
                  >
                    <Coin n={n * value(i)} />
                  </button>
                </div>
              ),
          )}
          <button className="action" onClick={() => open('mill')}>
            Produzir no moinho
          </button>
        </>
      )
    case 'coop':
      return (
        <>
          <p>
            Alimente as galinhas com 2 trigos para produzir 3 ovos em 30
            segundos.
          </p>
          <div className="row">
            <Icon name="crop" id={0} />
            <div>Trigo disponível • {f.stock[0]}</div>
          </div>
          {f.eggs ? (
            <button
              className="action"
              disabled={now() < f.eggs}
              onClick={() => act({ op: 'eggs' })}
            >
              {now() < f.eggs
                ? 'Ovos em ' + duration((f.eggs - now()) / 1000)
                : 'Recolher 3 ovos'}
            </button>
          ) : (
            <button
              className="action"
              disabled={f.stock[0] < 2}
              onClick={() => act({ op: 'feed' })}
            >
              Alimentar galinhas
            </button>
          )}
        </>
      )
    case 'mill':
      return f.job ? (
        <>
          <div className="row">
            <Icon name="crop" id={f.job.id} />
            {names[f.job.id]}
          </div>
          <button
            className="action"
            disabled={now() < f.job.at}
            onClick={() => act({ op: 'collect' })}
          >
            {now() < f.job.at
              ? 'Pronto em ' + duration((f.job.at - now()) / 1000)
              : 'Recolher produto'}
          </button>
        </>
      ) : (
        <>
          <p>
            Escolha uma receita para produzir com duas unidades da colheita.
          </p>
          {crops.map(
            (c, i) =>
              (lv >= c.level || f.stock[i] >= 2) && (
                <button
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
                </button>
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
  const pasture = useGame((s) => s.pasture),
    ready = farmReady(useGame((s) => s.farm.ranch))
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
      if (e.key === 'Escape') set({ panel: null, tool: 'auto' })
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  return (
    <>
      <div className="top">
        <button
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
        </button>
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
          <button
            className="cash"
            onClick={() => open('silo')}
            aria-label="Vender produtos"
          >
            <Coin n={f.coins} />
            <Plus size={23} />
          </button>
          <button
            className="circle"
            aria-label="Ajustes"
            onClick={() => open('settings')}
          >
            <Settings />
          </button>
        </div>
      </div>
      <div className="rancho">
        <button
          className="circle"
          onClick={() => (pasture ? events.focus() : controls.ranch())}
        >
          {pasture ? <House /> : <Fence />}
          {pasture ? 'Lavoura' : 'Rancho'}
          {ready > 0 && <b>{ready}</b>}
        </button>
        {pasture && (
          <button className="circle" onClick={() => open('ranch')}>
            Produção
          </button>
        )}
      </div>
      <div className="side">
        <button
          aria-label="Girar"
          className="circle"
          onClick={() => (controls.rotation += Math.PI / 4)}
        >
          <RotateCw />
        </button>
        <button
          className="circle"
          aria-label="Centralizar"
          onClick={() => events.focus()}
        >
          <LocateFixed />
        </button>
      </div>
      <div className="bottom">
        <button className="corner" onClick={() => open('orders')}>
          <Icon name="board" />
          <span>Pedidos</span>
          {done && (
            <b>
              <Check size={16} />
            </b>
          )}
        </button>
        <div className="tools">
          <button
            className={tool === 'auto' ? 'active' : ''}
            onClick={() => set({ tool: 'auto' })}
          >
            <Icon name="glove" />
            Mover
          </button>
          <button
            className={tool === 'plant' ? 'active' : ''}
            onClick={() => open('seeds')}
          >
            {tool === 'plant' ? (
              <Icon name="crop" id={seed} />
            ) : (
              <Icon name="plant" />
            )}
            Plantar
          </button>
          <button
            className={tool === 'harvest' ? 'active' : ''}
            onClick={() => {
              set({ tool: 'harvest' })
              say('Deslize sobre as plantas maduras')
            }}
          >
            <Icon name="sickle" />
            Colher
          </button>
          <button onClick={() => open('silo')}>
            <Icon name="bag" />
            Estoque
          </button>
        </div>
        <button className="corner" onClick={() => open('friends')}>
          <Icon name="friends" />
          <span>Amigos</span>
          {!!peers && <b>{peers}</b>}
        </button>
      </div>
      {panel && (
        <div
          className="shade"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) open(null)
          }}
        >
          <section role="dialog" aria-label={titles[panel]}>
            <header>
              {titles[panel]}
              <button
                className="close"
                aria-label="Fechar"
                onClick={() => open(null)}
              >
                <X />
              </button>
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
