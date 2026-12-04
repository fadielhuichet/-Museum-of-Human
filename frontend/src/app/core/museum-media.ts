import { Exhibition, Invention } from '../models/museum.models';

const ROOM_IMAGE_MAP: Record<string, string> = {
  'ai-robotics': '/assets/images/room-ai-robotics.jpg',
  'medicine-health': '/assets/images/room-medicine-health.jpg',
  'space-exploration': '/assets/images/room-space-exploration.jpg',
  'environmental-innovation': '/assets/images/inv-ocean-biosphere.jpg',
  'transportation-cities': '/assets/images/room-transport-cities.jpg',
  'energy-sustainability': '/assets/images/room-energy-fusion.jpg',
  'science-discoveries': '/assets/images/room-science-society.jpg',
  'human-culture-society': '/assets/images/hero-museum-atrium.jpg'
};

const INVENTION_IMAGE_MAP: Record<string, string> = {
  'transformer-architecture': '/assets/images/room-ai-robotics.jpg',
  'dextrous-tactile-robotics': '/assets/images/inv-neuro-robotics.jpg',
  'civic-explainable-auditor': '/assets/images/room-science-society.jpg',
  'crispr-gene-editing': '/assets/images/inv-crispr-dna.jpg',
  'mrna-programmable-vaccines': '/assets/images/room-medicine-health.jpg',
  'bioprinted-vascular-organs': '/assets/images/inv-neuro-robotics.jpg',
  'reusable-orbital-boosters': '/assets/images/inv-orbital-space.jpg',
  'james-webb-space-telescope': '/assets/images/room-space-exploration.jpg',
  'lunar-water-ice-habitat': '/assets/images/hero-museum-atrium.jpg',
  'ocean-plastics-autonomous-harvesters': '/assets/images/inv-ocean-biosphere.jpg',
  'direct-air-carbon-mineralization': '/assets/images/room-environment-energy.jpg',
  'biophilic-sponge-cities': '/assets/images/room-transport-cities.jpg',
  'solar-photovoltaic-cost-collapse': '/assets/images/room-environment-energy.jpg',
  'compact-stellarator-fusion': '/assets/images/room-energy-fusion.jpg',
  'ligo-gravitational-waves': '/assets/images/room-space-exploration.jpg',
  'alphafold-protein-universe': '/assets/images/inv-crispr-dna.jpg',
  'room-temp-quantum-biosensors': '/assets/images/room-science-society.jpg',
  'open-collaborative-knowledge': '/assets/images/hero-museum-atrium.jpg',
  'living-language-holo-archives': '/assets/images/room-science-society.jpg',
  'deliberative-civic-assemblies': '/assets/images/room-transport-cities.jpg'
};

const FALLBACK_GALLERY = [
  '/assets/images/room-ai-robotics.jpg',
  '/assets/images/inv-crispr-dna.jpg',
  '/assets/images/inv-orbital-space.jpg',
  '/assets/images/inv-ocean-biosphere.jpg',
  '/assets/images/inv-neuro-robotics.jpg',
  '/assets/images/room-energy-fusion.jpg',
  '/assets/images/room-medicine-health.jpg',
  '/assets/images/room-space-exploration.jpg',
  '/assets/images/room-transport-cities.jpg',
  '/assets/images/room-science-society.jpg'
];

export function resolveRoomImage(room: Exhibition): string {
  return ROOM_IMAGE_MAP[room.slug] || room.heroImageUrl || '/assets/images/hero-museum-atrium.jpg';
}

export function resolveInventionImage(inv: Invention): string {
  if (INVENTION_IMAGE_MAP[inv.slug]) {
    return INVENTION_IMAGE_MAP[inv.slug];
  }
  const url = inv.imageUrl?.trim() || '';
  if (url && !url.startsWith('/assets/images/room-')) {
    return url;
  }
  const idx = Math.abs(inv.id || inv.discoveryYear || 0) % FALLBACK_GALLERY.length;
  return FALLBACK_GALLERY[idx];
}
