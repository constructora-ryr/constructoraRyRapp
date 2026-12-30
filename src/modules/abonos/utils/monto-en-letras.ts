/**
 * Monto en letras para los recibos: 1200000 → "Un millón doscientos mil pesos"
 */

const UNIDADES = [
  '',
  'un',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
  'trece',
  'catorce',
  'quince',
  'dieciséis',
  'diecisiete',
  'dieciocho',
  'diecinueve',
  'veinte',
  'veintiún',
  'veintidós',
  'veintitrés',
  'veinticuatro',
  'veinticinco',
  'veintiséis',
  'veintisiete',
  'veintiocho',
  'veintinueve',
]
const DECENAS = [
  '',
  '',
  '',
  'treinta',
  'cuarenta',
  'cincuenta',
  'sesenta',
  'setenta',
  'ochenta',
  'noventa',
]
const CENTENAS = [
  '',
  'ciento',
  'doscientos',
  'trescientos',
  'cuatrocientos',
  'quinientos',
  'seiscientos',
  'setecientos',
  'ochocientos',
  'novecientos',
]

/** 0–999 */
function hastaMil(n: number): string {
  if (n === 100) return 'cien'
  const resto = n % 100
  const decena =
    resto < 30
      ? UNIDADES[resto]
      : [DECENAS[Math.floor(resto / 10)], UNIDADES[resto % 10]]
          .filter(Boolean)
          .join(' y ')
  return [CENTENAS[Math.floor(n / 100)], decena].filter(Boolean).join(' ')
}

/** 0–999.999 */
function hastaMillon(n: number): string {
  const miles = Math.floor(n / 1000)
  return [
    miles === 1 ? 'mil' : miles > 1 ? `${hastaMil(miles)} mil` : '',
    hastaMil(n % 1000),
  ]
    .filter(Boolean)
    .join(' ')
}

export function montoEnLetras(monto: number): string {
  const n = Math.round(Math.abs(monto))
  const millones = Math.floor(n / 1_000_000)
  const resto = n % 1_000_000

  const texto =
    n === 0
      ? 'cero'
      : [
          millones === 1
            ? 'un millón'
            : millones > 1
              ? `${hastaMillon(millones)} millones`
              : '',
          hastaMillon(resto),
        ]
          .filter(Boolean)
          .join(' ')

  // "Cien millones de pesos", pero "cien millones quinientos mil pesos"
  const de = millones > 0 && resto === 0 ? ' de' : ''
  const moneda = n === 1 ? 'peso' : 'pesos'
  return `${texto.charAt(0).toUpperCase()}${texto.slice(1)}${de} ${moneda}`
}
