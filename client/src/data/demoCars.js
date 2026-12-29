// The starter collection for demo mode and the landing page preview. These
// use the built-in sprites (a body shape plus a paint colour) rather than
// image files, so the whole demo costs zero extra bytes and zero API calls.
export const DEMO_CARS = [
  { id: 'demo-01', name: 'Twin Mill', series: 'Originals', color: '#f97316', body: 'muscle' },
  { id: 'demo-02', name: 'Deora II', series: 'Originals', color: '#4ade80', body: 'pickup' },
  { id: 'demo-03', name: 'Sand Drifter', series: 'Originals', color: '#facc15', body: 'coupe' },
  { id: 'demo-04', name: 'Rocket Box', series: 'Originals', color: '#a78bfa', body: 'van' },
  { id: 'demo-05', name: 'Night Shifter', series: 'Originals', color: '#38bdf8', body: 'racer' },
  { id: 'demo-06', name: 'Bone Shaker', series: 'HW Art Cars', color: '#e2e8f0', body: 'muscle' },
  { id: 'demo-07', name: 'Purple Passion', series: 'HW Art Cars', color: '#c084fc', body: 'coupe' },
  { id: 'demo-08', name: 'Kool Kombi', series: 'HW Art Cars', color: '#fb7185', body: 'van' },
  { id: 'demo-09', name: 'Rodger Dodger', series: 'Muscle Mania', color: '#0ea5e9', body: 'muscle' },
  { id: 'demo-10', name: '67 Camaro', series: 'Muscle Mania', color: '#f472b6', body: 'coupe' },
  { id: 'demo-11', name: 'Mach Speeder', series: 'Muscle Mania', color: '#ef4444', body: 'racer' },
  { id: 'demo-12', name: 'Custom 62', series: 'Muscle Mania', color: '#22c55e', body: 'pickup' },
]

// Which demo cars start out parked in each scene.
export const DEMO_PLACEMENTS = {
  garage: { 0: 'demo-01', 1: 'demo-05' },
  konbini: { 0: 'demo-03', 1: 'demo-11', 2: 'demo-07' },
}
