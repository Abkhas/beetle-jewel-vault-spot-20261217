// The Beetle Jewel Vault catalogue: every count is derived here.
// 42 named vaults x 12 named galleries x 10 vault hours = 5,040
// twin plates. Each plate hides 15 meddles, so the season holds
// 75,600 differences. 36 catalogued specimens x 8 ways Magpie
// Maude meddles = 288 kinds. No filler: vault walls, drawer felt
// and brass rails are identical on both twins, so every visible
// change is one catalogued, clickable meddle.
export const VAULTS = [
  "Emerald Drawer", "Ruby Cabinet", "Sapphire Case", "Amber Vault",
  "Opal Alcove", "Topaz Trunk", "Garnet Gallery", "Jade Closet",
  "Pearl Pantry", "Onyx Office", "Citrine Cellar", "Beryl Bureau",
  "Coral Corner", "Turquoise Tower", "Amethyst Annex", "Quartz Quiver",
  "Spinel Shelf", "Peridot Porch", "Zircon Zone", "Agate Arcade",
  "Jasper Joint", "Moonstone Mezzanine", "Sunstone Salon", "Lapis Lobby",
  "Malachite Manor", "Obsidian Observatory Nook", "Carnelian Closet",
  "Aquamarine Attic", "Tourmaline Terrace", "Hematite Hall",
  "Fluorite Foyer", "Kunzite Keep", "Morganite Museum", "Sardonyx Study",
  "Chrysoprase Chamber", "Labradorite Loft", "Aventurine Aisle",
  "Bloodstone Balcony", "Tigerseye Treasury", "Howlite Hideaway",
  "Sodalite Storey", "Rhodonite Room",
];
export const GALLERIES = [
  "Dawn Gallery", "Brass Gallery", "Velvet Gallery", "Glass Gallery",
  "Marble Gallery", "Cedar Gallery", "Ivory Gallery", "Copper Gallery",
  "Silk Gallery", "Granite Gallery", "Pearl Gallery", "Midnight Gallery",
];
export const HOURS = [
  "06:00", "08:00", "10:00", "12:00", "14:00",
  "16:00", "18:00", "20:00", "22:00", "00:00",
];
// shape: beetle | butterfly | gem | moth | dragonfly | snail
export const OBJECTS = [
  ["Scarab", "beetle", "#0fa36b"], ["Stag Beetle", "beetle", "#7c3aed"],
  ["Ladybird", "beetle", "#e11d48"], ["Jewel Wasp", "dragonfly", "#0891b2"],
  ["Atlas Moth", "moth", "#d97706"], ["Morpho", "butterfly", "#2563eb"],
  ["Emerald", "gem", "#059669"], ["Ruby", "gem", "#dc2626"],
  ["Sapphire", "gem", "#1d4ed8"], ["Firefly", "beetle", "#eab308"],
  ["Cicada", "moth", "#65a30d"], ["Mantis", "dragonfly", "#16a34a"],
  ["Opal", "gem", "#db2777"], ["Topaz", "gem", "#f59e0b"],
  ["Dragonfly", "dragonfly", "#0d9488"], ["Monarch", "butterfly", "#ea580c"],
  ["Garnet", "gem", "#991b1b"], ["Jade Snail", "snail", "#22c55e"],
  ["Longhorn", "beetle", "#9333ea"], ["Luna Moth", "moth", "#84cc16"],
  ["Amethyst", "gem", "#7e22ce"], ["Pearl Snail", "snail", "#f472b6"],
  ["Hercules", "beetle", "#b45309"], ["Swallowtail", "butterfly", "#facc15"],
  ["Turquoise", "gem", "#06b6d4"], ["Damselfly", "dragonfly", "#38bdf8"],
  ["Deathshead", "moth", "#57534e"], ["Coral Snail", "snail", "#fb7185"],
  ["Goliath", "beetle", "#0f766e"], ["Painted Lady", "butterfly", "#f97316"],
  ["Peridot", "gem", "#a3e635"], ["Grasshopper", "dragonfly", "#4d7c0f"],
  ["Rosy Moth", "moth", "#ec4899"], ["Amber Snail", "snail", "#f59e0b"],
  ["Weevil", "beetle", "#0369a1"], ["Glasswing", "butterfly", "#2dd4bf"],
];
export const MEDDLES = [
  ["repainted", "shell repainted a rival colour"],
  ["vanished", "specimen vanished, ghost outline left"],
  ["mirrored", "wing mark mirrored, pays half w/o loupe"],
  ["grown", "specimen grown, +6s when named"],
  ["shifted", "drawer shifted 14px, ring moves with it"],
  ["spot-count", "spots 3 become 6"],
  ["pattern", "stripes traded for dots, pays 3/4"],
  ["crowned", "gold crown added by Maude"],
];
export const PER_PLATE = 15;
export const PLATES = VAULTS.length * GALLERIES.length * HOURS.length;
export const DIFFERENCES = PLATES * PER_PLATE;
export const KINDS = OBJECTS.length * MEDDLES.length;

function rng(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
// Plate p: 24 drawer cells (6x4), 15 meddled. Families: all 8
// appear, 7 of them twice, the rotating eighth once, so family
// totals stay near-equal. Objects in meddled cells are distinct.
export function plate(p) {
  const rand = rng(p + 1013904223);
  const cells = Array.from({ length: 24 }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const objs = Array.from({ length: 36 }, (_, i) => i);
  for (let i = objs.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [objs[i], objs[j]] = [objs[j], objs[i]];
  }
  const single = p % 8;
  const fams = [];
  for (let f = 0; f < 8; f++) { fams.push(f); if (f !== single) fams.push(f); }
  for (let i = fams.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [fams[i], fams[j]] = [fams[j], fams[i]];
  }
  const drawers = cells.slice(0, 24).map((cell, i) => ({
    cell, object: objs[i % 24], meddle: -1,
  }));
  const meddles = [];
  for (let k = 0; k < PER_PLATE; k++) {
    const d = drawers[k];
    d.meddle = fams[k];
    meddles.push({ cell: d.cell, object: d.object, family: fams[k],
      kind: d.object * 8 + fams[k] });
  }
  drawers.sort((a, b) => a.cell - b.cell);
  const vault = Math.floor(p / (GALLERIES.length * HOURS.length));
  const gallery = Math.floor(p / HOURS.length) % GALLERIES.length;
  const hour = p % HOURS.length;
  const signature = meddles
    .map((m) => `${m.cell}.${m.object}.${m.family}`).sort().join("|");
  return { index: p, vault, gallery, hour, drawers, meddles, signature,
    name: `${VAULTS[vault]} · ${GALLERIES[gallery]} · ${HOURS[hour]}` };
}
export function audit() {
  const sigs = new Set();
  const kindCounts = new Array(KINDS).fill(0);
  const familyCounts = new Array(8).fill(0);
  let minSpacing = 1e9, total = 0;
  for (let p = 0; p < PLATES; p++) {
    const pl = plate(p);
    sigs.add(pl.signature);
    total += pl.meddles.length;
    const seenCells = new Set(), seenObjs = new Set();
    for (const m of pl.meddles) {
      kindCounts[m.kind]++; familyCounts[m.family]++;
      if (seenCells.has(m.cell) || seenObjs.has(m.object))
        throw new Error(`plate ${p} duplicate cell/object`);
      seenCells.add(m.cell); seenObjs.add(m.object);
    }
    // drawer centres on the cover grid: 61px columns, 76px rows
    for (let i = 0; i < pl.meddles.length; i++)
      for (let j = i + 1; j < pl.meddles.length; j++) {
        const a = pl.meddles[i].cell, b = pl.meddles[j].cell;
        const dx = (a % 6 - b % 6) * 61, dy = (Math.floor(a / 6) - Math.floor(b / 6)) * 76;
        minSpacing = Math.min(minSpacing, Math.hypot(dx, dy));
      }
  }
  return { plates: PLATES, differences: total, kinds: KINDS,
    perPlate: PER_PLATE, uniqueSignatures: sigs.size,
    kindMin: Math.min(...kindCounts), kindMax: Math.max(...kindCounts),
    kindCounts, familyCounts, minSpacingPx: Math.round(minSpacing) };
}
