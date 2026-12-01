// Same car drawing and damage codes as the staff app (wheelsync_mobileApp src/lib/inspectionData.js),
// so the printed checklist matches the paper form and the tablet screen.

// The paper form uses "GC" twice (Glass Chip and Gouges/Creases).
// `id` is unique and stored with the marks; `code` is what the paper shows.
export const DAMAGE_CODES = [
  { id: 'SH', code: 'SH', label: 'Swirls/Holograms' },
  { id: 'WS', code: 'WS', label: 'Water Spots' },
  { id: 'OX', code: 'OX', label: 'Oxidation' },
  { id: 'CF', code: 'CF', label: 'Clearcoat Failure' },
  { id: 'DS', code: 'DS', label: 'Deep Scratch' },
  { id: 'BD', code: 'BD', label: 'Bird Dropping' },
  { id: 'RP', code: 'RP', label: 'Rough Paint' },
  { id: 'UD', code: 'UD', label: 'Unknown Defect' },
  { id: 'PT', code: 'PT', label: 'Paint Transfer' },
  { id: 'PC', code: 'PC', label: 'Paint Chip' },
  { id: 'GS', code: 'GS', label: 'Glass Scratch' },
  { id: 'GC_GLASS', code: 'GC', label: 'Glass Chip' },
  { id: 'DD', code: 'DD', label: 'Dents/Dings' },
  { id: 'SS', code: 'SS', label: 'Side Swipe' },
  { id: 'CR', code: 'CR', label: 'Curb Rash' },
  { id: 'WD', code: 'WD', label: 'Wheel Damage' },
  { id: 'GC_GOUGE', code: 'GC', label: 'Gouges/Crease' },
]

export const damageById = Object.fromEntries(DAMAGE_CODES.map((d) => [d.id, d]))

// Drawing area is 300 x 464: front at the top, top view in the middle, sides folded out, rear at the bottom.
// cx/cy is where the damage marker is drawn.
export const ZONES = [
  { id: 'front_bumper', label: 'Front bumper / grille', shape: 'rect', x: 92, y: 36, w: 116, h: 34, r: 10, cx: 150, cy: 53 },
  { id: 'hood', label: 'Hood', shape: 'path', d: 'M108 86 Q150 78 192 86 L194 150 L106 150 Z', cx: 150, cy: 118 },
  { id: 'windshield', label: 'Windshield', shape: 'poly', points: '106,154 194,154 186,190 114,190', cx: 150, cy: 172, glass: true },
  { id: 'roof', label: 'Roof', shape: 'rect', x: 114, y: 194, w: 72, h: 84, r: 6, cx: 150, cy: 236 },
  { id: 'rear_glass', label: 'Rear glass', shape: 'poly', points: '114,282 186,282 194,312 106,312', cx: 150, cy: 297, glass: true },
  { id: 'trunk', label: 'Trunk', shape: 'path', d: 'M106 316 L194 316 L192 368 Q150 376 108 368 Z', cx: 150, cy: 342 },
  { id: 'rear_bumper', label: 'Rear bumper', shape: 'rect', x: 92, y: 392, w: 116, h: 34, r: 10, cx: 150, cy: 409 },

  { id: 'fender_lf', label: 'Left front fender', shape: 'rect', x: 44, y: 84, w: 46, h: 66, r: 10, cx: 72, cy: 117 },
  { id: 'door_lf', label: 'Left front door', shape: 'rect', x: 44, y: 154, w: 46, h: 76, r: 4, cx: 60, cy: 192 },
  { id: 'door_lr', label: 'Left rear door', shape: 'rect', x: 44, y: 234, w: 46, h: 72, r: 4, cx: 60, cy: 270 },
  { id: 'fender_lr', label: 'Left rear fender', shape: 'rect', x: 44, y: 310, w: 46, h: 66, r: 10, cx: 72, cy: 343 },
  { id: 'fender_rf', label: 'Right front fender', shape: 'rect', x: 210, y: 84, w: 46, h: 66, r: 10, cx: 228, cy: 117 },
  { id: 'door_rf', label: 'Right front door', shape: 'rect', x: 210, y: 154, w: 46, h: 76, r: 4, cx: 240, cy: 192 },
  { id: 'door_rr', label: 'Right rear door', shape: 'rect', x: 210, y: 234, w: 46, h: 72, r: 4, cx: 240, cy: 270 },
  { id: 'fender_rr', label: 'Right rear fender', shape: 'rect', x: 210, y: 310, w: 46, h: 66, r: 10, cx: 228, cy: 343 },

  { id: 'mirror_l', label: 'Left side mirror', shape: 'rect', x: 91, y: 147, w: 14, h: 10, r: 4, cx: 98, cy: 152 },
  { id: 'mirror_r', label: 'Right side mirror', shape: 'rect', x: 195, y: 147, w: 14, h: 10, r: 4, cx: 202, cy: 152 },

  { id: 'wheel_lf', label: 'Left front wheel', kind: 'wheel', shape: 'circle', rad: 20, cx: 34, cy: 117 },
  { id: 'wheel_lr', label: 'Left rear wheel', kind: 'wheel', shape: 'circle', rad: 20, cx: 34, cy: 343 },
  { id: 'wheel_rf', label: 'Right front wheel', kind: 'wheel', shape: 'circle', rad: 20, cx: 266, cy: 117 },
  { id: 'wheel_rr', label: 'Right rear wheel', kind: 'wheel', shape: 'circle', rad: 20, cx: 266, cy: 343 },
]

export const zoneById = Object.fromEntries(ZONES.map((z) => [z.id, z]))

// Numbers for the damaged parts in the order they were first marked: 1, 2, 3...
// On a post-rental sheet, pre-rental-only parts get the numbers after the new ones (same as the staff app).
export function zoneNumbers(marks, ghostMarks = []) {
  const order = []
  ;[...marks, ...ghostMarks].forEach((m) => { if (!order.includes(m.zone)) order.push(m.zone) })
  return Object.fromEntries(order.map((zone, index) => [zone, index + 1]))
}

function drawZone(zone) {
  const cls = `vc-part${zone.glass ? ' vc-glass' : ''}`
  if (zone.shape === 'rect') return `<rect class="${cls}" x="${zone.x}" y="${zone.y}" width="${zone.w}" height="${zone.h}" rx="${zone.r}"/>`
  if (zone.shape === 'path') return `<path class="${cls}" d="${zone.d}"/>`
  if (zone.shape === 'poly') return `<polygon class="${cls}" points="${zone.points}"/>`
  if (zone.shape === 'circle') return `<circle class="${cls}" cx="${zone.cx}" cy="${zone.cy}" r="${zone.rad}"/>`
  return ''
}

// Car drawing with a numbered red ring on each damaged part.
// Damage from the pre-rental inspection (post sheet only) shows as a dashed amber ring.
export function vehicleCheckSvg(marks = [], ghostMarks = []) {
  const numbers = zoneNumbers(marks, ghostMarks)
  const current = new Set(marks.map((m) => m.zone))
  const previous = new Set(ghostMarks.map((m) => m.zone).filter((zone) => !current.has(zone)))
  const parts = ZONES.map(drawZone).join('')
  const markers = ZONES
    .filter((zone) => current.has(zone.id) || previous.has(zone.id))
    .map((zone) => `<g>
        <circle class="${current.has(zone.id) ? 'vc-mark' : 'vc-ghost'}" cx="${zone.cx}" cy="${zone.cy}" r="${zone.kind === 'wheel' ? 9 : 10}"/>
        <text class="vc-num" x="${zone.cx}" y="${zone.cy}">${numbers[zone.id]}</text>
      </g>`)
    .join('')
  return `<svg viewBox="0 0 300 464" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Vehicle check list diagram">
    <style>
      .vc-part { fill: none; stroke: #111; stroke-width: 1.6; }
      .vc-glass { fill: #e6eef7; }
      .vc-mark { fill: #fff; stroke: #b91c1c; stroke-width: 2; }
      .vc-ghost { fill: #fff; stroke: #b45309; stroke-width: 1.6; stroke-dasharray: 4 3; }
      .vc-num { font: 700 12px Arial, sans-serif; text-anchor: middle; dominant-baseline: central; fill: #111; }
    </style>
    ${parts}${markers}
  </svg>`
}
