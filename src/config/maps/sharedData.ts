// All shared geographical constants used across map configs

export const AIRPORTS = [
  { coordinates: [-84.21, 9.99]  as [number,number], code: 'SJO', name: 'Juan Santamaría', flights: 42 },
  { coordinates: [-85.54, 10.59] as [number,number], code: 'LIR', name: 'Liberia Int\'l',   flights: 18 },
  { coordinates: [-84.13, 9.97]  as [number,number], code: 'TBQ', name: 'Tobías Bolaños',   flights: 12 },
];

export const CITY_NODES = [
  { coordinates: [-84.08, 9.93]  as [number,number], name: 'San José',   pop: 0.9 },
  { coordinates: [-84.15, 10.01] as [number,number], name: 'Alajuela',   pop: 0.6 },
  { coordinates: [-83.87, 9.99]  as [number,number], name: 'Cartago',    pop: 0.55 },
  { coordinates: [-85.43, 10.00] as [number,number], name: 'Liberia',    pop: 0.4 },
  { coordinates: [-84.83, 9.97]  as [number,number], name: 'Puntarenas', pop: 0.38 },
  { coordinates: [-84.43, 10.33] as [number,number], name: 'Ciu. Quesada',pop: 0.35 },
  { coordinates: [-83.03, 9.99]  as [number,number], name: 'Limón',      pop: 0.35 },
  { coordinates: [-85.58, 10.27] as [number,number], name: 'Santa Cruz',  pop: 0.28 },
];

// Tourist flow routes (overview particle system — keep lean for performance)
export const TOURISM_ROUTES = [
  { from: [-84.21, 9.99]  as [number,number], to: [-84.70, 10.46] as [number,number], color: [0,200,107]   as [number,number,number], flow: 840 },
  { from: [-84.21, 9.99]  as [number,number], to: [-84.14, 9.39]  as [number,number], color: [59,130,246]   as [number,number,number], flow: 620 },
  { from: [-84.21, 9.99]  as [number,number], to: [-84.82, 10.30] as [number,number], color: [245,158,11]   as [number,number,number], flow: 490 },
  { from: [-85.54, 10.59] as [number,number], to: [-85.84, 10.30] as [number,number], color: [0,200,107]    as [number,number,number], flow: 480 },
  { from: [-84.21, 9.99]  as [number,number], to: [-83.55, 8.54]  as [number,number], color: [139,92,246]   as [number,number,number], flow: 280 },
  { from: [-85.54, 10.59] as [number,number], to: [-84.70, 10.46] as [number,number], color: [245,158,11]   as [number,number,number], flow: 360 },
  { from: [-84.70, 10.46] as [number,number], to: [-84.82, 10.30] as [number,number], color: [6,182,212]    as [number,number,number], flow: 320 },
  { from: [-84.14, 9.39]  as [number,number], to: [-84.63, 9.62]  as [number,number], color: [249,115,22]   as [number,number,number], flow: 410 },
  { from: [-84.21, 9.99]  as [number,number], to: [-84.63, 9.62]  as [number,number], color: [249,115,22]   as [number,number,number], flow: 520 },
  { from: [-84.21, 9.99]  as [number,number], to: [-83.03, 9.99]  as [number,number], color: [59,130,246]   as [number,number,number], flow: 290 },
  { from: [-84.21, 9.99]  as [number,number], to: [-83.51, 10.54] as [number,number], color: [139,92,246]   as [number,number,number], flow: 350 },
  { from: [-85.54, 10.59] as [number,number], to: [-85.65, 9.98]  as [number,number], color: [0,200,107]    as [number,number,number], flow: 280 },
];

// Expanded road network — 30 segments covering the full country
export const ROAD_SEGMENTS = [
  // Central valley / San José metro (high congestion)
  { id: 'r1',  name: 'Route 27 (SJO – Jacó)',              path: [[-84.08,9.93],[-84.35,9.82],[-84.63,9.62]] as [number,number][], congestion: 0.72 },
  { id: 'r2',  name: 'Route 1 (Pan-Am North)',              path: [[-84.08,9.93],[-84.40,10.20],[-84.70,10.50],[-85.07,10.40],[-85.43,10.00]] as [number,number][], congestion: 0.45 },
  { id: 'r3',  name: 'Route 32 (SJO – Limón)',              path: [[-84.08,9.93],[-83.78,10.22],[-83.03,9.99]] as [number,number][], congestion: 0.88 },
  { id: 'r4',  name: 'Route 34 (Pacific Coast S)',          path: [[-84.63,9.62],[-84.30,9.35],[-83.80,8.80]] as [number,number][], congestion: 0.30 },
  { id: 'r5',  name: 'Route 1 (Pan-Am South)',              path: [[-84.08,9.93],[-83.92,9.86],[-83.50,9.20],[-83.18,8.63]] as [number,number][], congestion: 0.38 },
  { id: 'r6',  name: 'Route 2 (Cerro de la Muerte)',        path: [[-83.92,9.86],[-83.70,9.50],[-83.50,9.10]] as [number,number][], congestion: 0.25 },
  { id: 'r7',  name: 'Route 21 (Liberia – Nicoya)',         path: [[-85.43,10.00],[-85.45,10.15],[-85.30,9.85]] as [number,number][], congestion: 0.35 },
  { id: 'r8',  name: 'Route 18 (SJO – Arenal)',             path: [[-84.08,9.93],[-84.43,10.33],[-84.70,10.46]] as [number,number][], congestion: 0.55 },
  // Northern routes
  { id: 'r9',  name: 'Route 1N (Liberia – Nicaragua)',      path: [[-85.43,10.00],[-85.55,10.45],[-85.65,10.78],[-85.73,11.00]] as [number,number][], congestion: 0.20 },
  { id: 'r10', name: 'Route (SJO – Ciudad Quesada)',        path: [[-84.08,9.93],[-84.20,10.15],[-84.43,10.33]] as [number,number][], congestion: 0.48 },
  { id: 'r11', name: 'Route 4 (Ciu.Quesada – Sarapiquí)',   path: [[-84.43,10.33],[-84.10,10.45],[-83.97,10.45]] as [number,number][], congestion: 0.32 },
  { id: 'r12', name: 'Route (Sarapiquí – Tortuguero)',       path: [[-83.97,10.45],[-83.70,10.48],[-83.51,10.54]] as [number,number][], congestion: 0.22 },
  { id: 'r13', name: 'Route 16 (Ciu.Quesada – Upala)',      path: [[-84.43,10.33],[-84.65,10.68],[-85.02,10.89]] as [number,number][], congestion: 0.18 },
  { id: 'r14', name: 'Route (Ciu.Quesada – Los Chiles)',    path: [[-84.43,10.33],[-84.55,10.65],[-84.71,11.03]] as [number,number][], congestion: 0.15 },
  // Caribbean coast
  { id: 'r15', name: 'Route 36 (Limón – Tortuguero)',       path: [[-83.03,9.99],[-83.25,10.20],[-83.51,10.54]] as [number,number][], congestion: 0.30 },
  { id: 'r16', name: 'Route 160 (Caribbean South)',         path: [[-83.03,9.99],[-82.95,9.82],[-82.83,9.73],[-82.76,9.66]] as [number,number][], congestion: 0.35 },
  { id: 'r17', name: 'Route 10 (Cartago – Turrialba)',      path: [[-83.92,9.86],[-83.68,9.90],[-83.47,9.90]] as [number,number][], congestion: 0.42 },
  // Guanacaste coast
  { id: 'r18', name: 'Route (Liberia – Tamarindo)',         path: [[-85.43,10.00],[-85.60,10.20],[-85.84,10.30]] as [number,number][], congestion: 0.40 },
  { id: 'r19', name: 'Route (Liberia – Playa Flamingo)',    path: [[-85.43,10.00],[-85.60,10.25],[-85.78,10.44]] as [number,number][], congestion: 0.32 },
  { id: 'r20', name: 'Route (Santa Cruz – Sámara/Nosara)',  path: [[-85.58,10.27],[-85.50,10.05],[-85.52,9.88],[-85.65,9.98]] as [number,number][], congestion: 0.28 },
  { id: 'r21', name: 'Route (Liberia – Santa Cruz)',        path: [[-85.43,10.00],[-85.55,10.15],[-85.58,10.27]] as [number,number][], congestion: 0.30 },
  { id: 'r22', name: 'Route Cañas – Arenal',               path: [[-85.07,10.40],[-84.90,10.43],[-84.70,10.46]] as [number,number][], congestion: 0.30 },
  // Pacific south
  { id: 'r23', name: 'Route 243 (Puntarenas – Monteverde)', path: [[-84.83,9.97],[-84.83,10.10],[-84.82,10.30]] as [number,number][], congestion: 0.55 },
  { id: 'r24', name: 'Route (Jacó – Puntarenas)',           path: [[-84.63,9.62],[-84.75,9.80],[-84.83,9.97]] as [number,number][], congestion: 0.45 },
  { id: 'r25', name: 'Route (Puntarenas – Nicoya road)',    path: [[-84.83,9.97],[-85.10,10.05],[-85.30,9.85],[-85.45,10.15]] as [number,number][], congestion: 0.35 },
  { id: 'r26', name: 'Route (Quepos – Dominical – Uvita)',  path: [[-84.14,9.39],[-83.95,9.28],[-83.73,9.13]] as [number,number][], congestion: 0.28 },
  // Deep south
  { id: 'r27', name: 'Route 8 (SJO – Palmar Sur)',          path: [[-84.08,9.93],[-83.80,9.30],[-83.47,8.95]] as [number,number][], congestion: 0.22 },
  { id: 'r28', name: 'Route (Palmar Sur – Golfito)',        path: [[-83.47,8.95],[-83.30,8.75],[-83.18,8.63]] as [number,number][], congestion: 0.15 },
  { id: 'r29', name: 'Route 237 (to San Vito)',             path: [[-83.47,8.95],[-83.20,9.00],[-82.98,8.82]] as [number,number][], congestion: 0.18 },
  { id: 'r30', name: 'Route (Cartago – SJO ring)',          path: [[-83.92,9.86],[-83.97,9.89],[-84.08,9.93]] as [number,number][], congestion: 0.80 },
];

// 50 mobility routes for the Mobility Intelligence page
export const MOBILITY_ROUTES = [
  // From SJO hub
  { from: [-84.21,9.99]  as [number,number], to: [-84.70,10.46] as [number,number], color: [0,200,107]   as [number,number,number], flow: 840, label: 'SJO→Arenal' },
  { from: [-84.21,9.99]  as [number,number], to: [-84.14,9.39]  as [number,number], color: [59,130,246]  as [number,number,number], flow: 750, label: 'SJO→M.Antonio' },
  { from: [-84.21,9.99]  as [number,number], to: [-84.82,10.30] as [number,number], color: [245,158,11]  as [number,number,number], flow: 620, label: 'SJO→Monteverde' },
  { from: [-84.21,9.99]  as [number,number], to: [-84.63,9.62]  as [number,number], color: [249,115,22]  as [number,number,number], flow: 520, label: 'SJO→Jacó' },
  { from: [-84.21,9.99]  as [number,number], to: [-85.84,10.30] as [number,number], color: [6,182,212]   as [number,number,number], flow: 480, label: 'SJO→Tamarindo' },
  { from: [-84.21,9.99]  as [number,number], to: [-83.51,10.54] as [number,number], color: [139,92,246]  as [number,number,number], flow: 350, label: 'SJO→Tortuguero' },
  { from: [-84.21,9.99]  as [number,number], to: [-83.03,9.99]  as [number,number], color: [59,130,246]  as [number,number,number], flow: 290, label: 'SJO→Limón' },
  { from: [-84.21,9.99]  as [number,number], to: [-83.55,8.54]  as [number,number], color: [239,68,68]   as [number,number,number], flow: 200, label: 'SJO→Corcovado' },
  { from: [-84.21,9.99]  as [number,number], to: [-84.83,9.97]  as [number,number], color: [245,158,11]  as [number,number,number], flow: 380, label: 'SJO→Puntarenas' },
  { from: [-84.21,9.99]  as [number,number], to: [-85.65,9.98]  as [number,number], color: [0,200,107]   as [number,number,number], flow: 240, label: 'SJO→Nosara' },
  { from: [-84.21,9.99]  as [number,number], to: [-85.52,9.88]  as [number,number], color: [6,182,212]   as [number,number,number], flow: 210, label: 'SJO→Sámara' },
  { from: [-84.21,9.99]  as [number,number], to: [-82.83,9.73]  as [number,number], color: [16,185,129]  as [number,number,number], flow: 220, label: 'SJO→Cahuita' },
  { from: [-84.21,9.99]  as [number,number], to: [-82.76,9.66]  as [number,number], color: [16,185,129]  as [number,number,number], flow: 190, label: 'SJO→Pto.Viejo' },
  { from: [-84.21,9.99]  as [number,number], to: [-83.86,9.25]  as [number,number], color: [0,200,107]   as [number,number,number], flow: 280, label: 'SJO→Dominical' },
  { from: [-84.21,9.99]  as [number,number], to: [-84.43,10.33] as [number,number], color: [245,158,11]  as [number,number,number], flow: 310, label: 'SJO→Ciu.Quesada' },
  { from: [-84.21,9.99]  as [number,number], to: [-83.97,10.45] as [number,number], color: [16,185,129]  as [number,number,number], flow: 180, label: 'SJO→Sarapiquí' },
  { from: [-84.21,9.99]  as [number,number], to: [-85.45,10.15] as [number,number], color: [59,130,246]  as [number,number,number], flow: 270, label: 'SJO→Nicoya' },
  { from: [-84.21,9.99]  as [number,number], to: [-84.23,10.22] as [number,number], color: [139,92,246]  as [number,number,number], flow: 420, label: 'SJO→Poás' },
  { from: [-84.21,9.99]  as [number,number], to: [-83.73,9.13]  as [number,number], color: [0,200,107]   as [number,number,number], flow: 160, label: 'SJO→Uvita' },
  { from: [-84.21,9.99]  as [number,number], to: [-83.18,8.63]  as [number,number], color: [239,68,68]   as [number,number,number], flow: 180, label: 'SJO→Golfito' },
  // From LIR hub
  { from: [-85.54,10.59] as [number,number], to: [-84.70,10.46] as [number,number], color: [245,158,11]  as [number,number,number], flow: 360, label: 'LIR→Arenal' },
  { from: [-85.54,10.59] as [number,number], to: [-84.82,10.30] as [number,number], color: [59,130,246]  as [number,number,number], flow: 280, label: 'LIR→Monteverde' },
  { from: [-85.54,10.59] as [number,number], to: [-84.14,9.39]  as [number,number], color: [0,200,107]   as [number,number,number], flow: 240, label: 'LIR→M.Antonio' },
  { from: [-85.54,10.59] as [number,number], to: [-85.84,10.30] as [number,number], color: [249,115,22]  as [number,number,number], flow: 480, label: 'LIR→Tamarindo' },
  { from: [-85.54,10.59] as [number,number], to: [-85.65,9.98]  as [number,number], color: [6,182,212]   as [number,number,number], flow: 320, label: 'LIR→Nosara' },
  { from: [-85.54,10.59] as [number,number], to: [-85.52,9.88]  as [number,number], color: [16,185,129]  as [number,number,number], flow: 280, label: 'LIR→Sámara' },
  { from: [-85.54,10.59] as [number,number], to: [-85.45,10.15] as [number,number], color: [139,92,246]  as [number,number,number], flow: 350, label: 'LIR→Nicoya' },
  { from: [-85.54,10.59] as [number,number], to: [-84.83,9.97]  as [number,number], color: [245,158,11]  as [number,number,number], flow: 260, label: 'LIR→Puntarenas' },
  { from: [-85.54,10.59] as [number,number], to: [-85.78,10.44] as [number,number], color: [0,200,107]   as [number,number,number], flow: 310, label: 'LIR→Flamingo' },
  { from: [-85.54,10.59] as [number,number], to: [-84.63,9.62]  as [number,number], color: [59,130,246]  as [number,number,number], flow: 220, label: 'LIR→Jacó' },
  // From TBQ (Tobías Bolaños)
  { from: [-84.13,9.97]  as [number,number], to: [-84.70,10.46] as [number,number], color: [6,182,212]   as [number,number,number], flow: 290, label: 'TBQ→Arenal' },
  { from: [-84.13,9.97]  as [number,number], to: [-84.82,10.30] as [number,number], color: [0,200,107]   as [number,number,number], flow: 240, label: 'TBQ→Monteverde' },
  { from: [-84.13,9.97]  as [number,number], to: [-85.84,10.30] as [number,number], color: [245,158,11]  as [number,number,number], flow: 200, label: 'TBQ→Tamarindo' },
  { from: [-84.13,9.97]  as [number,number], to: [-84.63,9.62]  as [number,number], color: [249,115,22]  as [number,number,number], flow: 260, label: 'TBQ→Jacó' },
  { from: [-84.13,9.97]  as [number,number], to: [-84.14,9.39]  as [number,number], color: [59,130,246]  as [number,number,number], flow: 220, label: 'TBQ→M.Antonio' },
  // Inter-destination routes
  { from: [-84.70,10.46] as [number,number], to: [-84.82,10.30] as [number,number], color: [6,182,212]   as [number,number,number], flow: 320, label: 'Arenal→Monte.' },
  { from: [-84.70,10.46] as [number,number], to: [-83.51,10.54] as [number,number], color: [16,185,129]  as [number,number,number], flow: 190, label: 'Arenal→Tortu.' },
  { from: [-84.70,10.46] as [number,number], to: [-84.43,10.33] as [number,number], color: [59,130,246]  as [number,number,number], flow: 260, label: 'Arenal→Ciu.Q.' },
  { from: [-84.70,10.46] as [number,number], to: [-85.07,10.40] as [number,number], color: [0,200,107]   as [number,number,number], flow: 200, label: 'Arenal→Cañas' },
  { from: [-84.82,10.30] as [number,number], to: [-84.83,9.97]  as [number,number], color: [249,115,22]  as [number,number,number], flow: 280, label: 'Monte.→Punt.' },
  { from: [-84.82,10.30] as [number,number], to: [-84.63,9.62]  as [number,number], color: [6,182,212]   as [number,number,number], flow: 210, label: 'Monte.→Jacó' },
  { from: [-84.14,9.39]  as [number,number], to: [-84.63,9.62]  as [number,number], color: [245,158,11]  as [number,number,number], flow: 340, label: 'M.Ant→Jacó' },
  { from: [-84.14,9.39]  as [number,number], to: [-83.86,9.25]  as [number,number], color: [0,200,107]   as [number,number,number], flow: 260, label: 'M.Ant→Domi.' },
  { from: [-84.14,9.39]  as [number,number], to: [-83.55,8.54]  as [number,number], color: [239,68,68]   as [number,number,number], flow: 180, label: 'M.Ant→Corco.' },
  { from: [-85.84,10.30] as [number,number], to: [-85.65,9.98]  as [number,number], color: [139,92,246]  as [number,number,number], flow: 280, label: 'Tama→Nosara' },
  { from: [-85.84,10.30] as [number,number], to: [-85.52,9.88]  as [number,number], color: [6,182,212]   as [number,number,number], flow: 240, label: 'Tama→Sámara' },
  { from: [-85.84,10.30] as [number,number], to: [-85.78,10.44] as [number,number], color: [245,158,11]  as [number,number,number], flow: 310, label: 'Tama→Flamingo' },
  { from: [-83.03,9.99]  as [number,number], to: [-82.83,9.73]  as [number,number], color: [16,185,129]  as [number,number,number], flow: 280, label: 'Limón→Cahuita' },
  { from: [-83.03,9.99]  as [number,number], to: [-83.51,10.54] as [number,number], color: [59,130,246]  as [number,number,number], flow: 220, label: 'Limón→Tortu.' },
  { from: [-84.63,9.62]  as [number,number], to: [-84.83,9.97]  as [number,number], color: [249,115,22]  as [number,number,number], flow: 290, label: 'Jacó→Punt.' },
];

// Ferry routes
export const FERRY_ROUTES = [
  { from: [-84.83, 9.97] as [number,number], to: [-85.15, 9.97] as [number,number], name: 'Puntarenas - Nicoya', freq: 8 },
  { from: [-84.83, 9.97] as [number,number], to: [-84.95, 9.86] as [number,number], name: 'Paquera Ferry',       freq: 6 },
];

// National parks and protected areas (for Sustainability)
export const NATIONAL_PARKS = [
  {
    name: 'Corcovado NP', type: 'national_park', ecoScore: 95,
    polygon: [[-83.8,8.3],[-83.3,8.3],[-83.2,8.5],[-83.3,8.8],[-83.7,8.8],[-83.9,8.6],[-83.8,8.3]] as [number,number][],
  },
  {
    name: 'Tortuguero NP', type: 'national_park', ecoScore: 91,
    polygon: [[-83.7,10.3],[-83.35,10.3],[-83.3,10.5],[-83.4,10.8],[-83.7,10.75],[-83.8,10.5],[-83.7,10.3]] as [number,number][],
  },
  {
    name: 'Arenal NP', type: 'national_park', ecoScore: 88,
    polygon: [[-84.9,10.2],[-84.5,10.2],[-84.4,10.4],[-84.5,10.7],[-84.9,10.7],[-85.0,10.5],[-84.9,10.2]] as [number,number][],
  },
  {
    name: 'Manuel Antonio NP', type: 'national_park', ecoScore: 89,
    polygon: [[-84.25,9.28],[-84.05,9.28],[-83.95,9.38],[-84.05,9.52],[-84.2,9.52],[-84.28,9.42],[-84.25,9.28]] as [number,number][],
  },
  {
    name: 'Poás Volcano NP', type: 'national_park', ecoScore: 84,
    polygon: [[-84.3,10.12],[-84.1,10.12],[-84.05,10.22],[-84.1,10.32],[-84.3,10.32],[-84.35,10.22],[-84.3,10.12]] as [number,number][],
  },
  {
    name: 'Braulio Carrillo NP', type: 'national_park', ecoScore: 92,
    polygon: [[-84.1,10.0],[-83.7,10.0],[-83.65,10.15],[-83.7,10.3],[-84.1,10.3],[-84.15,10.15],[-84.1,10.0]] as [number,number][],
  },
  {
    name: 'Cahuita NP', type: 'national_park', ecoScore: 90,
    polygon: [[-82.95,9.7],[-82.75,9.7],[-82.7,9.82],[-82.75,9.95],[-82.95,9.95],[-83.0,9.82],[-82.95,9.7]] as [number,number][],
  },
  {
    name: 'Chirripó NP', type: 'national_park', ecoScore: 93,
    polygon: [[-83.6,9.3],[-83.3,9.3],[-83.25,9.5],[-83.3,9.7],[-83.6,9.7],[-83.65,9.5],[-83.6,9.3]] as [number,number][],
  },
  {
    name: 'Santa Rosa NP', type: 'national_park', ecoScore: 86,
    polygon: [[-85.9,10.6],[-85.6,10.6],[-85.55,10.75],[-85.6,10.95],[-85.9,10.95],[-85.95,10.75],[-85.9,10.6]] as [number,number][],
  },
];

// Wildlife corridors
export const WILDLIFE_CORRIDORS = [
  { path: [[-84.70,10.46],[-84.82,10.30],[-84.08,9.93]] as [number,number][], name: 'Arenal-Monteverde-SJ' },
  { path: [[-83.55,8.54],[-83.50,9.50],[-83.50,10.54]] as [number,number][], name: 'Southern Caribbean' },
  { path: [[-85.90,10.75],[-85.43,10.00],[-84.83,9.97]] as [number,number][], name: 'Guanacaste-Puntarenas' },
  { path: [[-83.70,10.30],[-83.97,10.45],[-84.43,10.33]] as [number,number][], name: 'Caribbean-Sarapiquí-North' },
];

// Costa Rica provinces (simplified polygons for choropleth)
export const PROVINCES = [
  {
    name: 'San José', id: 'sj', center: [-84.1, 9.9] as [number,number],
    visitors: 6200, revenue: 1820000, occupancy: 82, ecoScore: 79, growth: 8.2,
    polygon: [[-84.5,9.5],[-83.7,9.5],[-83.6,9.8],[-83.7,10.1],[-84.0,10.2],[-84.5,10.0],[-84.5,9.5]] as [number,number][],
  },
  {
    name: 'Guanacaste', id: 'gua', center: [-85.5, 10.5] as [number,number],
    visitors: 5100, revenue: 1540000, occupancy: 74, ecoScore: 82, growth: 14.5,
    polygon: [[-86.0,9.8],[-85.0,9.8],[-84.8,10.2],[-84.9,10.8],[-85.2,11.2],[-86.0,11.2],[-86.0,9.8]] as [number,number][],
  },
  {
    name: 'Alajuela', id: 'ala', center: [-84.3, 10.3] as [number,number],
    visitors: 4200, revenue: 1180000, occupancy: 71, ecoScore: 86, growth: 11.8,
    polygon: [[-84.8,9.9],[-83.9,9.9],[-83.8,10.3],[-84.1,10.8],[-84.7,11.0],[-85.0,10.6],[-84.8,9.9]] as [number,number][],
  },
  {
    name: 'Puntarenas', id: 'pun', center: [-84.5, 9.4] as [number,number],
    visitors: 3800, revenue: 1020000, occupancy: 68, ecoScore: 88, growth: 9.3,
    polygon: [[-85.5,8.0],[-83.6,8.0],[-83.4,8.5],[-83.6,9.5],[-84.5,9.8],[-85.0,9.5],[-85.5,9.0],[-85.5,8.0]] as [number,number][],
  },
  {
    name: 'Limón', id: 'lim', center: [-83.2, 10.0] as [number,number],
    visitors: 2100, revenue: 540000, occupancy: 62, ecoScore: 91, growth: 7.4,
    polygon: [[-84.0,8.5],[-82.6,8.5],[-82.6,11.2],[-83.4,11.2],[-83.8,10.5],[-83.8,9.5],[-84.0,8.5]] as [number,number][],
  },
  {
    name: 'Cartago', id: 'car', center: [-83.9, 9.85] as [number,number],
    visitors: 1600, revenue: 390000, occupancy: 61, ecoScore: 85, growth: 5.2,
    polygon: [[-84.0,9.5],[-83.5,9.5],[-83.3,9.7],[-83.4,10.0],[-83.7,10.1],[-84.0,10.0],[-84.0,9.5]] as [number,number][],
  },
  {
    name: 'Heredia', id: 'her', center: [-84.05, 10.1] as [number,number],
    visitors: 1800, revenue: 420000, occupancy: 66, ecoScore: 83, growth: 6.8,
    polygon: [[-84.3,9.9],[-83.8,9.9],[-83.7,10.1],[-83.8,10.4],[-84.1,10.4],[-84.3,10.2],[-84.3,9.9]] as [number,number][],
  },
];

// Incident zones
export const FLOOD_ZONES = [
  { name: 'Pacuare Basin',  risk: 0.90, polygon: [[-83.85,9.85],[-83.50,9.85],[-83.40,9.95],[-83.50,10.05],[-83.85,10.05],[-83.95,9.95],[-83.85,9.85]] as [number,number][] },
  { name: 'Pacific Coast',  risk: 0.65, polygon: [[-84.30,9.20],[-84.00,9.20],[-83.95,9.35],[-84.00,9.50],[-84.30,9.50],[-84.38,9.35],[-84.30,9.20]] as [number,number][] },
  { name: 'Caribbean Low',  risk: 0.75, polygon: [[-83.30,10.10],[-83.00,10.10],[-82.95,10.25],[-83.00,10.40],[-83.30,10.40],[-83.35,10.25],[-83.30,10.10]] as [number,number][] },
  { name: 'Guanacaste Dry', risk: 0.45, polygon: [[-85.70,10.20],[-85.40,10.20],[-85.35,10.40],[-85.40,10.60],[-85.70,10.60],[-85.75,10.40],[-85.70,10.20]] as [number,number][] },
];

export const ROAD_CLOSURES = [
  { path: [[-83.90,9.98],[-83.70,10.00],[-83.60,10.05]] as [number,number][], reason: 'Landslide' },
  { path: [[-84.30,9.40],[-84.20,9.35],[-84.10,9.30]] as [number,number][], reason: 'Flooding' },
  { path: [[-85.60,10.22],[-85.65,10.26],[-85.72,10.28]] as [number,number][], reason: 'Rock Fall' },
];

// Hex grid generator for carbon impact (Sustainability)
function hexVertices(cx: number, cy: number, r: number): [number,number][] {
  return Array.from({ length: 7 }, (_, i) => {
    const a = (i * Math.PI * 2) / 6 - Math.PI / 6;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as [number,number];
  });
}

function inCostaRica(lng: number, lat: number): boolean {
  if (lat < 8.0 || lat > 11.2 || lng < -86.0 || lng > -82.5) return false;
  if (lng < -84.5 && lat < 9.5) return false;
  if (lng > -83.0 && lat > 10.8) return false;
  if (lng < -85.5 && lat < 10.0) return false;
  return true;
}

export const CARBON_HEX_GRID = (() => {
  const R = 0.18;
  const colStep = R * Math.sqrt(3);
  const rowStep = R * 1.5;
  const result: { polygon: [number,number][]; impact: number; lng: number; lat: number }[] = [];
  let row = 0;
  for (let lat = 8.1; lat < 11.2; lat += rowStep) {
    const offset = (row % 2) * (colStep / 2);
    for (let lng = -86.0 + offset; lng < -82.5; lng += colStep) {
      if (inCostaRica(lng, lat)) {
        result.push({
          polygon: hexVertices(lng, lat, R * 0.88),
          impact: 0.15 + Math.random() * 0.65,
          lat, lng,
        });
      }
    }
    row++;
  }
  return result;
})();
