export const SHEET_A_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_033353_86dbd0e6-6e51-442e-ba2b-4e1477ea2131.png&w=2048&q=85';

export const SHEET_B_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261214_033413_e95e92e4-30c8-45cb-82cd-a5fcee33e2af.png&w=2048&q=85';

export interface DiveMission {
  id: string;
  code: string;
  name: string;
  region: string;
  coordinates: string;
  maxDepthM: number;
  pressureAtm: number;
  tempC: string;
  duration: string;
  date: string;
  vessel: string;
  summary: string;
  finding: string;
  /** Normalized 0..1 depth points across descent, bottom traverse, ascent */
  profile: number[];
}

export const DIVE_MISSIONS: DiveMission[] = [
  {
    id: 'mariana',
    code: 'EXP-114',
    name: 'Challenger Basin Rim',
    region: 'Western Pacific · Mariana Trench',
    coordinates: '11°22.4′ N, 142°35.5′ E',
    maxDepthM: 10912,
    pressureAtm: 1086,
    tempC: '1.4 °C',
    duration: '11h 42m',
    date: 'October 2026',
    vessel: 'DSV Pelagia IV',
    summary:
      'A three-hour traverse along the southern serpentine fault wall where alkaline fluid seeps sustain microbial mats in perpetual darkness.',
    finding:
      'Recorded 14 translucent hadal snailfish feeding along a previously uncharted carbonate chimney at 8,140 m before reaching the sediment floor.',
    profile: [0.02, 0.24, 0.56, 0.84, 0.96, 1.0, 0.99, 0.97, 0.72, 0.38, 0.08, 0.01],
  },
  {
    id: 'kermadec',
    code: 'EXP-109',
    name: 'Kermadec Abyssal Fault',
    region: 'South Pacific · Tonga-Kermadec Arc',
    coordinates: '31°56.8′ S, 177°18.1′ W',
    maxDepthM: 8420,
    pressureAtm: 838,
    tempC: '1.8 °C',
    duration: '09h 15m',
    date: 'July 2026',
    vessel: 'DSV Pelagia IV',
    summary:
      'Acoustic swath mapping and low-light optical imaging of giant amphipod aggregations drawn to sunken kelp falls along the trench axis.',
    finding:
      'Photographed specimens of Alicella gigantea exceeding 31 cm in length alongside dense fields of stalked glass sponges.',
    profile: [0.02, 0.18, 0.48, 0.74, 0.79, 0.81, 0.77, 0.78, 0.55, 0.29, 0.06, 0.01],
  },
  {
    id: 'puerto-rico',
    code: 'EXP-102',
    name: 'Milwaukee Deep Escarpment',
    region: 'North Atlantic · Puerto Rico Trench',
    coordinates: '19°42.1′ N, 66°58.9′ W',
    maxDepthM: 8376,
    pressureAtm: 834,
    tempC: '2.1 °C',
    duration: '08h 50m',
    date: 'April 2026',
    vessel: 'RV Borealis / Pelagia IV',
    summary:
      'Vertical cliff survey inspecting sheared basalt terraces exposed by oblique plate subduction along the deepest point in the Atlantic.',
    finding:
      'Captured synchronized bioluminescent alarm pulses across three distinct crown jellyfish colonies descending through 3,900 m.',
    profile: [0.02, 0.28, 0.62, 0.76, 0.78, 0.76, 0.8, 0.69, 0.44, 0.21, 0.05, 0.01],
  },
  {
    id: 'kuril',
    code: 'EXP-096',
    name: 'Kuril-Kamchatka Cold Seeps',
    region: 'Northwest Pacific · Subarctic Trench',
    coordinates: '44°18.0′ N, 150°41.2′ E',
    maxDepthM: 7890,
    pressureAtm: 785,
    tempC: '1.2 °C',
    duration: '09h 04m',
    date: 'January 2026',
    vessel: 'DSV Pelagia III',
    summary:
      'High-latitude winter deployment studying methane-driven chemosynthetic beds thriving under freezing bottom currents.',
    finding:
      'Mapped 2.4 kilometres of undisturbed pogonophoran tube-worm meadows anchored directly into basaltic scree.',
    profile: [0.02, 0.22, 0.51, 0.71, 0.74, 0.73, 0.72, 0.68, 0.49, 0.25, 0.07, 0.01],
  },
  {
    id: 'sandwich',
    code: 'EXP-088',
    name: 'Meteor Deep Southern Rim',
    region: 'Southern Ocean · South Sandwich Trench',
    coordinates: '55°13.6′ S, 26°11.4′ W',
    maxDepthM: 7432,
    pressureAtm: 740,
    tempC: '-0.1 °C',
    duration: '07h 58m',
    date: 'November 2025',
    vessel: 'DSV Pelagia III',
    summary:
      'Sub-zero benthic survey documenting Antarctic bottom water cascading into the Southern Ocean trench floor.',
    finding:
      'Recovered high-resolution photogrammetry of a 19th-century survey vessel anchor encrusted with manganese nodules at 4,280 m.',
    profile: [0.02, 0.19, 0.44, 0.66, 0.69, 0.68, 0.65, 0.61, 0.42, 0.19, 0.05, 0.01],
  },
];

export type SpecimenCategory = 'all' | 'fauna' | 'vessels';

export interface SpecimenPlate {
  id: string;
  plateNo: string;
  name: string;
  latin: string;
  category: 'fauna' | 'vessels';
  depthRange: string;
  depthPercent: [number, number]; // 0..100 for depth bar
  spriteClass: 'o-angler' | 'o-jelly' | 'o-nautilus' | 'o-sub' | 'o-diver' | 'o-anchor';
  bioluminescence: string;
  summary: string;
  fieldNote: string;
  adaptation: string;
}

export const SPECIMEN_PLATES: SpecimenPlate[] = [
  {
    id: 'angler',
    plateNo: 'PLATE I',
    name: 'Humpback Anglerfish',
    latin: 'Melanocetus johnsonii',
    category: 'fauna',
    depthRange: '2,000 – 4,500 m',
    depthPercent: [18, 44],
    spriteClass: 'o-angler',
    bioluminescence: '475 nm cyan-blue esca lure',
    summary:
      'An ambush predator of the bathypelagic dark, suspending a bacteria-lit illicium directly before translucent inward-curving fangs.',
    fieldNote:
      'Observed hovering nearly motionless for 22 minutes in 2.4 °C water, expending minimal metabolic energy while pulsing its dorsal lure.',
    adaptation:
      'Elastic stomach membrane allows ingestion of prey up to twice its own body length; skin absorbs 99.95% of stray bioluminescent light.',
  },
  {
    id: 'jelly',
    plateNo: 'PLATE II',
    name: 'Crown Bioluminescent Jelly',
    latin: 'Atolla wyvillei',
    category: 'fauna',
    depthRange: '1,000 – 4,000 m',
    depthPercent: [10, 38],
    spriteClass: 'o-jelly',
    bioluminescence: '468 nm burglar-alarm ring flash',
    summary:
      'A deep-water scyphozoan that sweeps through the midnight zone trailing a single elongated hypertrophied tentacle.',
    fieldNote:
      'When brushed by the submersible bow wave, the bell ignited in a rotating sapphire ripple visible 30 metres away through pitch black water.',
    adaptation:
      'Circular light wave acts as a decoy signal, attracting larger apex predators to disrupt whatever threatens the jellyfish.',
  },
  {
    id: 'nautilus',
    plateNo: 'PLATE III',
    name: 'Chambered Deep Nautilus',
    latin: 'Nautilus pompilius',
    category: 'fauna',
    depthRange: '150 – 750 m',
    depthPercent: [3, 12],
    spriteClass: 'o-nautilus',
    bioluminescence: 'None · logarithmic aragonite shell',
    summary:
      'A living cephalopod relic patrolling steep fore-reef slopes, regulating buoyancy by osmotic gas exchange across thirty sealed chambers.',
    fieldNote:
      'Tracked ascending 380 vertical metres after dusk along the Kermadec seamount flank before retreating to cold twilight ledges at dawn.',
    adaptation:
      'Implosion limit approaches 800 metres; pinhole eyes operate without lenses to detect faint silhouettes against downwelling moonlight.',
  },
  {
    id: 'sub',
    plateNo: 'PLATE IV',
    name: 'DSV Pelagia IV',
    latin: 'Full-Ocean-Depth Titanium Sphere',
    category: 'vessels',
    depthRange: '0 – 11,000 m',
    depthPercent: [0, 100],
    spriteClass: 'o-sub',
    bioluminescence: 'Dual 60,000 lm wide-spectrum LEDs',
    summary:
      'Our custom two-person syntactic-foam research submersible machined from 90 mm Grade-5 titanium alloy for hadal trench endurance.',
    fieldNote:
      'Drop-weight ballast system enables silent, zero-thruster descent at 1.1 metres per second so fragile gelatinous fauna remain undisturbed.',
    adaptation:
      'Tested to 1,250 atmospheres in hyperbaric chambers; carries dual seven-function manipulators and low-noise acoustic Doppler sonar.',
  },
  {
    id: 'diver',
    plateNo: 'PLATE V',
    name: 'Atmospheric Rig 07',
    latin: 'Articulated One-Atmosphere Suit',
    category: 'vessels',
    depthRange: '0 – 610 m',
    depthPercent: [0, 10],
    spriteClass: 'o-diver',
    bioluminescence: 'Helmet-mounted blue-shift strobe',
    summary:
      'An articulated hard-shell diving system allowing human oceanographers to work directly on twilight reefs without decompression sickness.',
    fieldNote:
      'Fluid-bearing rotary joints keep shoulder and wrist mobility effortless even under sixty atmospheres of crushing external water column.',
    adaptation:
      'Closed-circuit oxygen scrubbers maintain sea-level cabin pressure for up to 48 hours of emergency life support.',
  },
  {
    id: 'anchor',
    plateNo: 'PLATE VI',
    name: '1894 Survey Anchor',
    latin: 'Wrought-Iron Admiralty Pattern',
    category: 'vessels',
    depthRange: '4,280 m',
    depthPercent: [37, 43],
    spriteClass: 'o-anchor',
    bioluminescence: 'Colonized by stalked hexactinellids',
    summary:
      'A lost sounding-ship bower anchor resting upright on abyssal basalt, now serving as an artificial reef for slow-growing glass sponges.',
    fieldNote:
      'At four kilometres depth, iron oxidizes slowly enough that century-old forging marks remain legible beneath delicate siliceous lace.',
    adaptation:
      'Provides rare hard substrate across thousands of square kilometres of soft pelagic ooze.',
  },
];

export interface OceanZone {
  id: string;
  name: string;
  greek: string;
  minM: number;
  maxM: number;
  sunlight: string;
  tempRange: string;
  summary: string;
  inhabitants: string;
}

export const OCEAN_ZONES: OceanZone[] = [
  {
    id: 'epipelagic',
    name: 'Sunlight Zone',
    greek: 'Epipelagic',
    minM: 0,
    maxM: 200,
    sunlight: '100% → 1%',
    tempRange: '24 °C → 14 °C',
    summary:
      'Wind-mixed surface waters where photosynthesis fuels the base of nearly all marine food webs.',
    inhabitants: 'Phytoplankton, pelagic tunas, sea turtles, reef cephalopods',
  },
  {
    id: 'mesopelagic',
    name: 'Twilight Zone',
    greek: 'Mesopelagic',
    minM: 200,
    maxM: 1000,
    sunlight: '1% → 0.001%',
    tempRange: '14 °C → 5 °C',
    summary:
      'Dim indigo realm hosting the largest daily animal migration on Earth as billions of organisms rise each night to feed.',
    inhabitants: 'Chambered nautilus, lanternfish, siphonophores, vampire squid',
  },
  {
    id: 'bathypelagic',
    name: 'Midnight Zone',
    greek: 'Bathypelagic',
    minM: 1000,
    maxM: 4000,
    sunlight: '0% (Bioluminescence only)',
    tempRange: '4 °C → 2 °C',
    summary:
      'Total solar absence. Every flash of light is biological—used for hunting, camouflage, or startling predators.',
    inhabitants: 'Humpback anglerfish, Atolla crown jellyfish, gulper eels',
  },
  {
    id: 'abyssopelagic',
    name: 'The Abyss',
    greek: 'Abyssopelagic',
    minM: 4000,
    maxM: 6000,
    sunlight: '0%',
    tempRange: '2 °C → 1.5 °C',
    summary:
      'Vast rolling plains of marine snow covering more than half of the Earth’s solid surface beneath crushing hydrostatic pressure.',
    inhabitants: 'Tripod fish, dumbo octopuses, sea pigs, stalked glass sponges',
  },
  {
    id: 'hadal',
    name: 'Hadal Trenches',
    greek: 'Hadalpelagic',
    minM: 6000,
    maxM: 11000,
    sunlight: '0%',
    tempRange: '1.5 °C → -0.1 °C',
    summary:
      'V-shaped tectonic chasms plunging twice as deep as Mount Everest is tall—less charted than the far side of the Moon.',
    inhabitants: 'Hadal snailfish, supergiant amphipods, piezophilic microbes',
  },
];

export interface ResearchPaper {
  num: string;
  title: string;
  discipline: string;
  year: string;
  abstract: string;
  metric: string;
}

export const RESEARCH_PAPERS: ResearchPaper[] = [
  {
    num: '01',
    title: 'Acoustic Swath Cartography of Unmapped Trench Walls',
    discipline: 'Bathymetry · Western Pacific',
    year: '2026',
    abstract:
      'Deploying synthetic-aperture sonar 120 metres above abyssal cliffs reveals steep serpentine terraces invisible to satellite altimetry.',
    metric: '4,820 km² charted at 15 cm resolution',
  },
  {
    num: '02',
    title: 'Bioluminescent Spectral Signalling Below 3,500 Metres',
    discipline: 'Deep Optics · Photo-Ecology',
    year: '2025',
    abstract:
      'Ultra-sensitive low-light cameras capture blue-green flash choreography without artificial floodlights that blind abyssal fauna.',
    metric: '468–482 nm peak emission window',
  },
  {
    num: '03',
    title: 'Trimethylamine N-Oxide & Cellular Pressure Resilience',
    discipline: 'Hadal Physiology · Biochemistry',
    year: '2025',
    abstract:
      'Tracking osmolyte concentrations inside hadal snailfish explains how delicate enzymes fold cleanly at 1,000 atmospheres.',
    metric: '8,336 m deepest verified vertebrate',
  },
];

export interface CrewMember {
  id: string;
  name: string;
  role: string;
  station: string;
  hours: string;
  maxDepth: string;
  bio: string;
  emblem: 'compass' | 'shell' | 'sonar' | 'helmet';
}

export const CREW_MEMBERS: CrewMember[] = [
  {
    id: 'mara',
    name: 'Mara Lindqvist',
    role: 'Chief Oceanographer & Founder',
    station: 'Tromsø · Field Director',
    hours: '1,480 hrs submerged',
    maxDepth: '10,912 m',
    bio: 'Led fourteen full-ocean-depth deployments across the Pacific Rim and authored the Abyssal Field Atlas of Hadal Fauna.',
    emblem: 'compass',
  },
  {
    id: 'kenji',
    name: 'Dr. Kenji Takahashi',
    role: 'Lead Hadal Biologist',
    station: 'Yokosuka · Specimen Archivist',
    hours: '940 hrs submerged',
    maxDepth: '8,420 m',
    bio: 'Specializes in bioluminescent communication and pressure-adapted cellular chemistry among gelatinous deep-sea invertebrates.',
    emblem: 'shell',
  },
  {
    id: 'elena',
    name: 'Capt. Elena Rostova',
    role: 'Chief Submersible Pilot',
    station: 'Reykjavik · DSV Pelagia IV',
    hours: '2,120 hrs submerged',
    maxDepth: '10,912 m',
    bio: 'Former polar hydrographer who oversees titanium hull certification, syntactic buoyancy tuning, and trench-wall navigation.',
    emblem: 'helmet',
  },
  {
    id: 'tomas',
    name: 'Dr. Tomas Alverez',
    role: 'Bathymetric Cartographer',
    station: 'Woods Hole · Acoustic Systems',
    hours: '670 hrs submerged',
    maxDepth: '8,376 m',
    bio: 'Translates raw multibeam echo-sounder returns into hand-finished copperplate-style topographic charts of the ocean floor.',
    emblem: 'sonar',
  },
];
