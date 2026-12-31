/** A place with a marker on the travel map. */
export interface PlaceData {
  map: string;
  kind: 'town' | 'wild';
  x: number; // marker position on ui/map.png
  y: number;
  from?: string; // the place you have to pass through to get here
  about: string;
  lamp?: { x: number; y: number }; // top left of its Waylamp; travellers arrive just below it
  proof?: string; // a flag that only someone who has been here can have, for saves older than the map
}

export const PLACE_LIST: PlaceData[] = [
  { map: 'wickham', kind: 'town', x: 176, y: 166, about: 'A harbor village that smells of salt and fresh bread. Home.', lamp: { x: 20, y: 9 } },
  { map: 'mossback', kind: 'wild', x: 200, y: 112, from: 'wickham', about: 'An old forest road, with a shrine where memories gather.' },
  { map: 'cindermouth', kind: 'town', x: 172, y: 54, from: 'mossback', about: 'A forge town by a lake of lava. Wear thick boots.', lamp: { x: 25, y: 18 } },
  { map: 'cinder_depths', kind: 'wild', x: 252, y: 50, from: 'cindermouth', about: 'Warm tunnels, and a foundry nobody finished leaving.' },
  { map: 'drowned_market', kind: 'town', x: 66, y: 138, from: 'wickham', about: 'A city on stilts over a city under water. Everything is for sale.', lamp: { x: 24, y: 21 }, proof: 'met_ysolde' },
  { map: 'sunken_streets', kind: 'wild', x: 62, y: 192, from: 'drowned_market', about: 'The old streets below the Market. Some only open at low tide.' },
  { map: 'galehook', kind: 'town', x: 50, y: 86, from: 'drowned_market', about: 'Cliff-top houses tied together with rope. The wind does most of the talking.', lamp: { x: 21, y: 21 } },
  { map: 'galehook_cliffs', kind: 'wild', x: 46, y: 46, from: 'galehook', about: 'High meadows with sky between them. Step into the wind and it does the rest.' },
  { map: 'palefrost', kind: 'town', x: 112, y: 26, from: 'galehook_cliffs', about: 'A town under snow, where everything wears a name tag. People keep losing the words.', lamp: { x: 21, y: 20 } },
  { map: 'snowfields', kind: 'wild', x: 74, y: 10, from: 'palefrost', about: 'White as far as you can see, and a lake that carries you off. Follow the posts.' },
  { map: 'causeway', kind: 'wild', x: 101, y: 100, from: 'palefrost', about: 'A road over the sea that is only there at night, and at the end of it the lighthouse.' },
];

export const PLACES: Record<string, PlaceData> = Object.fromEntries(PLACE_LIST.map((p) => [p.map, p]));

export const lampFlag = (map: string): string => `waylamp_${map}`;
export const foundFlag = (map: string): string => `found_${map}`;
