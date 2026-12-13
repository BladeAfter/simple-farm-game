import { useId } from 'react'
import { crops } from '../systems/crops'
type Design =
  | 'hat'
  | 'coin'
  | 'board'
  | 'glove'
  | 'sickle'
  | 'bag'
  | 'plant'
  | 'sun'
  | 'friends'
  | 'star'
  | 'crop'
export function Icon({ name, id = 0 }: { name: Design; id?: number }) {
  const uid = useId().replaceAll(':', '')
  const g = (n: string) => 'url(#' + uid + n + ')'
  const gold = g('y'),
    green = g('g'),
    brown = g('b'),
    blue = g('u'),
    paper = g('p')
  const fruit = crops[id % 15]?.color
  return (
    <svg
      className={'art ' + name}
      viewBox="0 0 64 64"
      aria-hidden="true"
      fill={gold}
      stroke="#713914"
      strokeWidth="2.3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        {[
          ['y', '#fff372', '#ffac0b', '#e76b04'],
          ['g', '#c6fa44', '#6fc420', '#2e8d2c'],
          ['b', '#e79c4f', '#bc632d', '#843615'],
          ['p', '#fffef4', '#ffebbd', '#de9850'],
          ['u', '#84e4ff', '#3aacec', '#2b61ac'],
          ['m', '#f6fcff', '#becedb', '#6e829c'],
        ].map(([n, c, d, e]) => (
          <linearGradient id={uid + n} key={n} x2=".18" y2="1">
            <stop stopColor={c} />
            <stop offset=".68" stopColor={d} />
            <stop offset="1" stopColor={e} />
          </linearGradient>
        ))}
      </defs>
      {name === 'coin' && (
        <>
          <circle cx="32" cy="34" r="27" fill="#d4770a" />
          <circle cx="32" cy="30" r="27" />
          <circle cx="32" cy="30" r="20" fill="#ffb006" stroke="#df7600" />
          <path
            d="M32 13l5 11 12 1-9 9 2 12-10-6-11 6 2-12-9-9 13-1z"
            fill="#fff077"
            stroke="#e18a00"
          />
          <path
            d="M11 27q1-11 13-16"
            fill="none"
            stroke="#fffcd1"
            strokeWidth="4"
          />
        </>
      )}
      {name === 'hat' && (
        <>
          <path d="M7 61Q10 42 32 43T57 61" fill={blue} />
          <path d="M12 30Q9 49 23 47L45 45Q55 44 52 23Z" fill={brown} />
          <rect x="14" y="16" width="36" height="36" rx="17" fill="#ffcc8b" />
          <path
            d="M14 34Q17 34 25 26Q35 34 50 34L47 22 15 20Z"
            fill="#854120"
          />
          <path d="M25 37v2m14-2v2" stroke="#472410" strokeWidth="3.5" />
          <path d="M28 43q4 5 8 0" fill="none" />
          <path d="M13 23L19 8Q32 2 45 8L52 23Z" />
          <path d="M15 17L50 16 52 23 13 23Z" fill="#de4325" />
          <ellipse cx="32" cy="24" rx="30" ry="6" />
          <path d="M37 16Q38 3 55 2Q52 15 37 16Z" fill={green} />
        </>
      )}
      {name === 'star' && (
        <path d="M32 3Q35 3 42 20L59 22Q64 24 59 29L47 41 50 57Q50 62 45 59L32 52 16 60Q12 61 13 55L16 40 3 27Q0 23 6 22L22 20Q30 3 32 3Z" />
      )}
      {name === 'glove' && (
        <g transform="rotate(-18 32 32)">
          <path
            d="M18 49C14 43 4 34 6 30Q9 24 18 32V15Q22 8 26 15V9Q31 3 35 9V14Q41 7 44 15V22Q53 15 53 26L51 42 45 51Z"
            fill={paper}
          />
          <path d="M26 14V26M35 14V25M44 20V28M17 32Q26 31 28 39" fill="none" />
          <rect x="16" y="47" width="32" height="11" rx="4" fill={blue} />
          <circle cx="40" cy="52" r="2" />
        </g>
      )}
      {name === 'sickle' && (
        <g transform="rotate(6 32 32)">
          <path d="M30 43C64 37 57 10 21 5C66 0 77 46 32 52Z" fill={g('m')} />
          <path d="M34 44L10 14" stroke="#6e3615" strokeWidth="9" />
          <path d="M34 44L10 14" stroke="#df9447" strokeWidth="5" />
          <path d="M10 9L25 27Q24 34 17 35L3 17Q2 10 10 9" fill={brown} />
          <path d="M23 38L31 32 39 43 31 50Z" />
          <path
            d="M47 16Q59 27 48 39"
            stroke="white"
            strokeWidth="3"
            fill="none"
          />
        </g>
      )}
      {name === 'board' && (
        <g transform="rotate(-9 32 32)">
          <rect x="9" y="9" width="46" height="52" rx="6" fill={brown} />
          <rect x="14" y="13" width="36" height="42" rx="3" fill={paper} />
          <path d="M22 9H27A6 6 0 0 1 39 9H43V18H22Z" />
          <path
            d="M19 29l4 4 7-9M19 43l4 4 7-9"
            fill="none"
            stroke="#58a328"
            strokeWidth="4"
          />
          <path d="M35 29h10M35 43h10" stroke="#bf8444" strokeWidth="3" />
        </g>
      )}
      {name === 'bag' && (
        <>
          <rect x="23" y="4" width="18" height="19" rx="5" fill={brown} />
          <rect x="6" y="27" width="52" height="26" rx="7" fill={brown} />
          <rect x="12" y="12" width="40" height="48" rx="10" fill={green} />
          <path d="M11 30V18Q12 9 31 10T53 18V30Q31 42 11 30Z" fill={brown} />
          <path d="M17 18Q27 13 42 17" stroke="#ffbf70" fill="none" />
          <rect x="19" y="40" width="26" height="16" rx="4" fill={brown} />
          <rect x="26" y="27" width="12" height="11" rx="2" />
          <path d="M30 32H34" />
        </>
      )}
      {name === 'plant' && (
        <>
          <path
            d="M33 40Q29 20 8 15Q7 34 32 35M32 28Q33 6 58 5Q56 25 32 28"
            fill={green}
          />
          <path
            d="M32 45V28L47 15M32 35L19 24"
            stroke="#357328"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M5 49L17 41 24 42 32 37 41 41 49 40 60 50Q56 60 31 59T5 49Z"
            fill={brown}
          />
          <path
            d="M15 49l4-2m11 4 2-2m11-2h3"
            stroke="#ffba70"
            strokeWidth="4"
          />
        </>
      )}
      {name === 'sun' && (
        <g stroke="#df780b">
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d="M32 3V8"
              transform={'rotate(' + 45 * i + ' 32 32)'}
              stroke="#ffb00b"
              strokeWidth="6"
            />
          ))}
          <circle cx="32" cy="32" r="18" />
          <path
            d="M21 29Q23 22 29 21"
            stroke="#fffcce"
            fill="none"
            strokeWidth="4"
          />
        </g>
      )}
      {name === 'friends' && (
        <>
          {[0, 1].map((i) => (
            <g
              key={i}
              transform={'translate(' + (i ? 4 : 26) + ' ' + (i ? 6 : 1) + ')'}
            >
              <path
                d="M1 49Q1 30 17 30T33 49Q17 57 1 49Z"
                fill={i ? blue : green}
              />
              <circle cx="17" cy="22" r="13" fill="#ffcb8b" />
              <path
                d="M4 24Q0 6 17 6T30 24L21 16Q15 21 4 24Z"
                fill={i ? brown : gold}
              />
            </g>
          ))}
        </>
      )}
      {name === 'crop' &&
        (id >= 37 && id <= 39 ? (
          <>
            <path d="M5 26Q16 6 38 10L59 37V52L5 44Z" fill={gold} />
            <path d="M5 26L59 37V52L5 44Z" fill="#f6a619" />
            <circle cx="23" cy="21" r="4" fill="#e99713" />
            <circle cx="40" cy="40" r="3" />
          </>
        ) : id === 35 ? (
          <>
            <path
              d="M10 22L20 10L42 9L55 26L50 45L30 55L13 46Z"
              fill="#432838"
            />
            <path
              d="M16 25L23 18L32 21M41 30L34 37L24 33"
              fill="none"
              stroke="#91615d"
              strokeWidth="5"
            />
          </>
        ) : id >= 34 ? (
          <>
            <path
              d="M23 8H41V20L50 30V55Q32 62 14 55V30L23 20Z"
              fill="#fffdf0"
            />
            <rect
              x="14"
              y="31"
              width="36"
              height="18"
              fill={id === 36 ? green : id === 40 ? '#f88a98' : blue}
            />
            <rect x="20" y="5" width="24" height="9" rx="4" fill={brown} />
          </>
        ) : id >= 31 ? (
          <>
            <path
              d="M20 17L15 6H50L44 18Q69 60 33 59Q-4 60 20 17Z"
              fill={paper}
            />
            <path d="M20 17H44" strokeWidth="5" />
            <circle
              cx="32"
              cy="38"
              r="11"
              fill={id === 31 ? blue : id === 32 ? '#ff9173' : green}
            />
          </>
        ) : id === 30 ? (
          <ellipse cx="32" cy="32" rx="18" ry="25" fill={paper} />
        ) : id >= 15 ? (
          <>
            <rect x="14" y="14" width="36" height="44" rx="10" fill={fruit} />
            <rect x="13" y="7" width="38" height="11" rx="4" fill={brown} />
            <rect x="14" y="29" width="36" height="16" fill={paper} />
          </>
        ) : id === 0 || id === 11 ? (
          <g transform="rotate(31 32 32)">
            <path d="M32 60V12" strokeWidth="4" />
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                fill={gold}
                d={
                  'M32 ' +
                  (46 - i * 12) +
                  'q-16-2-15-17 12 2 15 14 4-12 15-14 0 14-15 17Z'
                }
              />
            ))}
            <ellipse cx="32" cy="10" rx="5" ry="9" />
          </g>
        ) : (
          <g transform="rotate(20 32 32)">
            <path
              d={
                id === 2
                  ? 'M14 26Q32 10 50 26L35 58Q32 62 29 58Z'
                  : 'M11 36Q10 15 32 18Q53 15 53 36Q52 57 32 57Q11 57 11 36Z'
              }
              fill={fruit}
            />
            <path
              d="M32 22Q10 22 13 8Q27 7 32 18Q35 4 49 6Q50 19 32 22Z"
              fill={green}
            />
            <path
              d="M21 34Q22 29 26 28"
              stroke="white"
              opacity=".74"
              strokeWidth="4"
              fill="none"
            />
            {id === 1 && (
              <path
                d="M11 27Q24 31 32 50Q40 29 54 27Q54 56 32 58Q11 56 11 27"
                fill={green}
              />
            )}
          </g>
        ))}
    </svg>
  )
}
