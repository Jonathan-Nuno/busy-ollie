import type { Look } from '../types'

/**
 * Crews: what he and his five minis wear when they are all dressed at once. He is the one in charge, and the minis are
 * all in the clothes of the set, the second and the fourth with a piece more. The keys are those of `HATS`, `CLOTHES` and
 * `ACCESSORIES`, with the hat `santa`.
 */
export type Crew = { name: string; him: Look; minis: readonly [Look, Look, Look, Look, Look] }

export const CREWS: Record<string, Crew> = {
  rainy: {
    name: 'Rainy day',
    him: { hat: 'umbrella', clothes: 'raincoat' },
    minis: [
      { clothes: 'raincoat' },
      { hat: 'umbrella', clothes: 'raincoat' },
      { clothes: 'raincoat' },
      { hat: 'umbrella', clothes: 'raincoat' },
      { clothes: 'raincoat' },
    ],
  },
  snow: {
    name: 'Snow day',
    him: { hat: 'beanie', clothes: 'fleece', accessory: 'scarf' },
    minis: [
      { hat: 'beanie', clothes: 'fleece' },
      { hat: 'beanie', clothes: 'fleece', accessory: 'scarf' },
      { hat: 'beanie', clothes: 'fleece' },
      { hat: 'beanie', clothes: 'fleece', accessory: 'scarf' },
      { hat: 'beanie', clothes: 'fleece' },
    ],
  },
  beach: {
    name: 'Beach day',
    him: { clothes: 'breton', accessory: 'shades' },
    minis: [
      { clothes: 'breton' },
      { hat: 'straw', clothes: 'breton' },
      { clothes: 'breton' },
      { hat: 'straw', clothes: 'breton' },
      { clothes: 'breton' },
    ],
  },
  bedtime: {
    name: 'Bedtime',
    him: { hat: 'nightcap', clothes: 'pyjamas' },
    minis: [
      { clothes: 'pyjamas' },
      { hat: 'nightcap', clothes: 'pyjamas' },
      { clothes: 'pyjamas' },
      { hat: 'nightcap', clothes: 'pyjamas' },
      { clothes: 'pyjamas' },
    ],
  },
  birthday: {
    name: 'Birthday',
    him: { hat: 'party', accessory: 'bowTie' },
    minis: [
      { hat: 'party' },
      { hat: 'party', accessory: 'bandana' },
      { hat: 'party' },
      { hat: 'party', accessory: 'bandana' },
      { hat: 'party' },
    ],
  },
  christmas: {
    name: 'Christmas',
    him: { hat: 'santa', clothes: 'christmas' },
    minis: [
      { hat: 'antlers', clothes: 'christmas' },
      { hat: 'antlers', clothes: 'christmas', accessory: 'redNose' },
      { hat: 'antlers', clothes: 'christmas' },
      { hat: 'antlers', clothes: 'christmas', accessory: 'redNose' },
      { hat: 'antlers', clothes: 'christmas' },
    ],
  },
}
