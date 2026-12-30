/**
 * Trazos del monograma "RR". Aparte del componente para que los documentos
 * imprimibles los usen sin cargar la animación.
 */

export const PIEZAS_MONOGRAMA = [
  {
    id: 'r-izquierda',
    d: 'M461 0 770 6C830 15 989 90 989 283 989 490 805 520 805 520L996 751 897 870 514 399H680C680 399 801 397 801 283 801 167 680 167 680 167H461Z',
    desde: { x: -160, y: -120 },
  },
  {
    id: 'pata-izquierda',
    d: 'M485 450H513L644 626V1116H485Z',
    desde: { x: 0, y: 220 },
  },
  {
    id: 'r-derecha',
    d: 'M1499 1H1310C1150 1 1036 120 1036 270 1036 385 1110 483 1217 521L723 1116H921L1499 401H1313C1250 397 1204 345 1204 285 1204 230 1245 171 1297 171H1499Z',
    desde: { x: 170, y: -205 },
  },
  {
    id: 'pata-derecha',
    d: 'M1460 538V987H1300V738Z',
    desde: { x: 0, y: 220 },
  },
  {
    id: 'base',
    d: 'M985 1078H1460V1116H956Z',
    desde: { x: 220, y: 0 },
  },
]
