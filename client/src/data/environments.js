import garage640 from '../assets/art/garage-640.webp'
import garage1408 from '../assets/art/garage-1408.webp'
import konbini640 from '../assets/art/konbini-640.webp'
import konbini1600 from '../assets/art/konbini-1600.webp'

// One description of every place a car can live. Navigation, the landing
// page, the dashboard and the scene pages all read from here, so a scene is
// named and described the same way everywhere. Ids match the rows the API
// seeds into the environments table.
export const ENVIRONMENTS = [
  {
    id: 'rack',
    name: 'The Rack',
    route: '/dashboard',
    slots: 0,
    capacity: 'Every car',
    blurb: 'Your whole collection on a wooden shelf, sorted by series.',
  },
  {
    id: 'garage',
    name: 'Virtual Garage',
    route: '/garage',
    slots: 2,
    capacity: '2 bays',
    blurb: 'Two cars on the shop floor. Click one to give it a wash.',
    effect: 'wash',
    art: { small: garage640, large: garage1408, width: 1408, height: 768 },
    // Pinned to the open concrete in the artwork.
    slotPositions: [
      { left: '10%', top: '67%', width: '39%', height: '29%' },
      { left: '52%', top: '67%', width: '39%', height: '29%', flipX: true },
    ],
  },
  {
    id: 'konbini',
    name: 'Konbini Lot',
    route: '/konbini',
    slots: 3,
    capacity: '3 bays',
    blurb: 'Three cars parked under Mt Fuji at dusk. Click one to flash its lights.',
    effect: 'sparkle',
    art: { small: konbini640, large: konbini1600, width: 1600, height: 893 },
    // Centred on the three parking bays in the artwork.
    slotPositions: [
      { left: '15%', top: '58%', width: '23%', height: '24%' },
      { left: '39%', top: '58%', width: '23%', height: '24%' },
      { left: '63%', top: '58%', width: '23%', height: '24%' },
    ],
  },
]

export const SCENES = ENVIRONMENTS.filter((env) => env.slots > 0)

export function environmentById(id) {
  return ENVIRONMENTS.find((env) => env.id === id) ?? null
}
