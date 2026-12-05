import type { CountrySimulationRuleset } from './scenarioTypes';

export const COUNTRY_SIMULATION_RULESETS: Record<string, CountrySimulationRuleset> = {
  ma: {
    countryId: 'ma',
    countryName: 'Morocco',
    drivingSide: 'right',
    speedUnit: 'km/h',
    markings: {
      centerlineColor: 'white',
      centerlineDash: [12, 32], // T1 modulation (3m dash / ~10m gap)
      warningDash: [18, 8],     // T3 modulation (3m dash / 1.33m gap)
      edgeLineDash: [14, 14],   // T2 modulation (3m dash / 3.5m gap)
      yieldLineStyle: 'triangles',
      crosswalkStyle: 'zebra-50cm',
      hasBelishaBeacons: false,
      hasApproachDiamonds: false,
      hasZigZagLines: false,
    },
    urbanPriority: {
      rule: 'priorite-a-droite',
      label: 'Priorité à droite (Law 52-05)',
      description:
        'At unmarked Moroccan urban intersections without active lights or priority signs, vehicles must yield to traffic approaching from their right.',
      stopSignText: 'STOP',
    },
    roundabout: {
      circulation: 'counter-clockwise',
      entrySignLabel: 'Cédez-le-passage',
      priorityLabel: 'Carrefour à sens giratoire (Art. 78, Decree 2-10-420)',
      description:
        'Counter-clockwise ring with triangular Cédez-le-passage yield markings; entering drivers yield to circulating traffic on the left and signal right before exiting.',
    },
    pedestrian: {
      label: '50cm Passage pour Piétons (NARSA)',
      description:
        'Wide 50cm white parallel zebra stripes. Approaching vehicles must slow and stop before the crosswalk when pedestrians wait at the curb or walk across.',
      signLabel: 'Passage Piétons',
    },
    trafficLights: {
      hasPreGreenRedAmber: false,
      mounting: 'vertical',
      greenHue: 'emerald',
      permissiveTurnOnRed: false,
      greenTicks: 240,
      amberTicks: 100,
      redAmberTicks: 0,
      allRedTicks: 40,
      description:
        'Vertical 3-aspect signals (Green -> Amber -> Red). Opposing axes share green phases; left-turning vehicles yield to oncoming traffic, and no turn-on-red is permitted.',
    },
    highway: {
      networkName: 'Autoroutes du Maroc (ADM)',
      speedLimitLabel: '120 km/h',
      shoulderLabel: 'Bande d’arrêt d’urgence (T2/T4)',
      mergeSignLabel: 'Cédez-le-passage',
      exitSignLabel: 'Voie de décélération',
      description:
        'Right-hand motorway with dedicated acceleration lane (voie d’accélération) yielding to mainline traffic, T3 exit warning dashes, and emergency shoulder.',
    },
  },
  us: {
    countryId: 'us',
    countryName: 'United States',
    drivingSide: 'right',
    speedUnit: 'mph',
    markings: {
      centerlineColor: 'yellow',
      centerlineDash: [16, 16],
      warningDash: [18, 10],
      edgeLineDash: [1000, 0],
      yieldLineStyle: 'shark-teeth',
      crosswalkStyle: 'continental',
      hasBelishaBeacons: false,
      hasApproachDiamonds: false,
      hasZigZagLines: false,
    },
    urbanPriority: {
      rule: 'four-way-stop',
      label: '4-Way All-Way STOP (MUTCD R1-1)',
      description:
        'All approaches come to a complete stop behind solid white bars and proceed in arrival order; simultaneous arrivals yield to the right.',
      stopSignText: 'STOP',
    },
    roundabout: {
      circulation: 'counter-clockwise',
      entrySignLabel: 'YIELD',
      priorityLabel: 'Modern Roundabout (MUTCD R1-2)',
      description:
        'Counter-clockwise circulation with shark-teeth yield lines and setback continental crosswalks; entering drivers yield to circulating traffic.',
    },
    pedestrian: {
      label: 'MUTCD Continental Crosswalk',
      description:
        'High-visibility white bar crosswalks with yellow opposing centerlines; drivers yield to pedestrians entering or inside the crosswalk.',
      signLabel: 'PED XING',
    },
    trafficLights: {
      hasPreGreenRedAmber: false,
      mounting: 'horizontal',
      greenHue: 'emerald',
      permissiveTurnOnRed: true,
      greenTicks: 240,
      amberTicks: 100,
      redAmberTicks: 0,
      allRedTicks: 40,
      description:
        'Overhead signals (Green -> Yellow -> Red). Opposing axes share green; permissive right-turn-on-red is allowed after a complete stop when clear.',
    },
    highway: {
      networkName: 'Interstate Highway System',
      speedLimitLabel: '65–80 mph',
      shoulderLabel: 'Right Paved Shoulder',
      mergeSignLabel: 'MERGE / YIELD',
      exitSignLabel: 'EXIT',
      description:
        'Yellow left median line, dotted white merge extension, and right-side acceleration/deceleration ramps where entering traffic yields to mainline.',
    },
  },
  uk: {
    countryId: 'uk',
    countryName: 'United Kingdom',
    drivingSide: 'left',
    speedUnit: 'mph',
    markings: {
      centerlineColor: 'white',
      centerlineDash: [16, 24],
      warningDash: [20, 8],
      edgeLineDash: [12, 12],
      yieldLineStyle: 'dashed-bars',
      crosswalkStyle: 'zebra-zigzag',
      hasBelishaBeacons: true,
      hasApproachDiamonds: false,
      hasZigZagLines: true,
    },
    urbanPriority: {
      rule: 'major-minor-give-way',
      label: 'Major / Minor Give Way (Highway Code)',
      description:
        'Left-hand traffic where East-West major road holds priority while North-South minor approaches wait behind double-broken Give Way lines.',
      stopSignText: 'GIVE WAY',
    },
    roundabout: {
      circulation: 'clockwise',
      entrySignLabel: 'GIVE WAY',
      priorityLabel: 'Clockwise Roundabout (Rules 184–190)',
      description:
        'Traffic circulates clockwise; approaching drivers keep left, give way to vehicles coming from the right, and signal left before exiting.',
    },
    pedestrian: {
      label: 'Zebra Crossing with Belisha Beacons',
      description:
        'Flashing amber Belisha beacons, white zig-zag no-overtaking zones, and Rule H2 priority requiring vehicles to stop for waiting and crossing pedestrians.',
      signLabel: 'Zebra',
    },
    trafficLights: {
      hasPreGreenRedAmber: true,
      mounting: 'vertical',
      greenHue: 'emerald',
      permissiveTurnOnRed: false,
      greenTicks: 240,
      amberTicks: 90,
      redAmberTicks: 50,
      allRedTicks: 35,
      description:
        '4-phase sequence (Red -> Red+Amber -> Green -> Amber -> Red). Left-hand lanes, no turn-on-red without a green filter arrow.',
    },
    highway: {
      networkName: 'National Motorways (M-Network)',
      speedLimitLabel: '70 mph',
      shoulderLabel: 'Hard Shoulder',
      mergeSignLabel: 'GIVE WAY',
      exitSignLabel: 'EXIT SLIP',
      description:
        'Left-hand motorway with left-side entry and exit slip roads; merging drivers give way to lane-1 mainline traffic.',
    },
  },
  jp: {
    countryId: 'jp',
    countryName: 'Japan',
    drivingSide: 'left',
    speedUnit: 'km/h',
    markings: {
      centerlineColor: 'white',
      centerlineDash: [16, 18],
      warningDash: [20, 8],
      edgeLineDash: [1000, 0],
      yieldLineStyle: 'dashed-bars',
      crosswalkStyle: 'japanese-diamond',
      hasBelishaBeacons: false,
      hasApproachDiamonds: true,
      hasZigZagLines: false,
    },
    urbanPriority: {
      rule: 'major-minor-give-way',
      label: 'Major Arterial & 止まれ (Tomare) Stop',
      description:
        'Left-hand traffic where minor cross streets come to a mandatory full stop at inverted-triangle Tomare signs before yielding to the wider road.',
      stopSignText: '止まれ',
    },
    roundabout: {
      circulation: 'clockwise',
      entrySignLabel: '徐行 / YIELD',
      priorityLabel: 'Clockwise Roundabout (2014 NPA Standard)',
      description:
        'Left-hand entry into clockwise circulation; entering vehicles yield to circulating traffic coming from the right and signal left on exit.',
    },
    pedestrian: {
      label: 'Diamond-Warned Crosswalk (Road Traffic Act)',
      description:
        'Two white approach diamonds warn drivers ahead of the crosswalk; vehicles must come to a full stop whenever pedestrians wait or cross.',
      signLabel: '横断歩道',
    },
    trafficLights: {
      hasPreGreenRedAmber: false,
      mounting: 'horizontal',
      greenHue: 'cyan',
      permissiveTurnOnRed: false,
      greenTicks: 240,
      amberTicks: 100,
      redAmberTicks: 0,
      allRedTicks: 40,
      description:
        'Horizontal signals with blue-green ("ao") go lenses. Left-hand lanes; no turn-on-red unless an arrow signal or exemption plate is present.',
    },
    highway: {
      networkName: 'National Expressways (NEXCO)',
      speedLimitLabel: '100–120 km/h',
      shoulderLabel: 'Left Road Shoulder',
      mergeSignLabel: '合流注意',
      exitSignLabel: '出口 EXIT',
      description:
        'Left-hand expressway where entering vehicles accelerate along the left slip lane and merge cooperatively without impeding mainline traffic.',
    },
  },
  de: {
    countryId: 'de',
    countryName: 'Germany',
    drivingSide: 'right',
    speedUnit: 'km/h',
    markings: {
      centerlineColor: 'white',
      centerlineDash: [14, 24],
      warningDash: [18, 8],
      edgeLineDash: [1000, 0],
      yieldLineStyle: 'triangles',
      crosswalkStyle: 'zebra-50cm',
      hasBelishaBeacons: false,
      hasApproachDiamonds: false,
      hasZigZagLines: false,
    },
    urbanPriority: {
      rule: 'rechts-vor-links',
      label: 'Rechts-vor-Links (StVO § 8)',
      description:
        'At unmarked Tempo-30 urban intersections, drivers yield to vehicles approaching from the right.',
      stopSignText: 'STOP',
    },
    roundabout: {
      circulation: 'counter-clockwise',
      entrySignLabel: 'Vorfahrt gewähren',
      priorityLabel: 'Kreisverkehr (Zeichen 215 + 205)',
      description:
        'Counter-clockwise roundabout; drivers do not signal on entry, yield to traffic inside the circle, and must signal right upon exiting.',
    },
    pedestrian: {
      label: 'Zebrastreifen (StVO § 26 / Zeichen 293)',
      description:
        'Drivers must slow down and stop if necessary for pedestrians waiting at or crossing a Zebrastreifen; overtaking near crossings is prohibited.',
      signLabel: 'Zebrastreifen',
    },
    trafficLights: {
      hasPreGreenRedAmber: true,
      mounting: 'vertical',
      greenHue: 'emerald',
      permissiveTurnOnRed: false,
      greenTicks: 240,
      amberTicks: 90,
      redAmberTicks: 50,
      allRedTicks: 35,
      description:
        '4-phase sequence (Red -> Red+Amber -> Green -> Amber -> Red). No turn-on-red unless a fixed Grünpfeil plate is mounted.',
    },
    highway: {
      networkName: 'Bundesautobahn',
      speedLimitLabel: '130 km/h advisory',
      shoulderLabel: 'Seitenstreifen',
      mergeSignLabel: 'Zeichen 205',
      exitSignLabel: 'Ausfahrt',
      description:
        'Right-hand Autobahn with strict keep-right discipline (Rechtsfahrgebot); mainline holds absolute priority over Beschleunigungsstreifen merge lanes.',
    },
  },
  fr: {
    countryId: 'fr',
    countryName: 'France',
    drivingSide: 'right',
    speedUnit: 'km/h',
    markings: {
      centerlineColor: 'white',
      centerlineDash: [12, 32],
      warningDash: [18, 8],
      edgeLineDash: [14, 14],
      yieldLineStyle: 'triangles',
      crosswalkStyle: 'zebra-50cm',
      hasBelishaBeacons: false,
      hasApproachDiamonds: false,
      hasZigZagLines: false,
    },
    urbanPriority: {
      rule: 'priorite-a-droite',
      label: 'Priorité à droite (Code de la route)',
      description:
        'At unmarked intersections without yield/priority signage, vehicles must yield to traffic approaching from their right.',
      stopSignText: 'STOP',
    },
    roundabout: {
      circulation: 'counter-clockwise',
      entrySignLabel: 'Cédez-le-passage',
      priorityLabel: 'Carrefour à sens giratoire',
      description:
        'Counter-clockwise circular intersection with Cédez-le-passage yield markings; traffic inside the ring holds priority.',
    },
    pedestrian: {
      label: 'Passages Piétons (Code de la route)',
      description:
        'White parallel crossing bars; vehicles must yield to any pedestrian clearly intending to cross or already on the crossing.',
      signLabel: 'Piétons',
    },
    trafficLights: {
      hasPreGreenRedAmber: false,
      mounting: 'vertical',
      greenHue: 'emerald',
      permissiveTurnOnRed: false,
      greenTicks: 240,
      amberTicks: 100,
      redAmberTicks: 0,
      allRedTicks: 40,
      description:
        'Vertical 3-aspect signals (Green -> Amber -> Red) with low repeater lamps; motor vehicles stop on solid red.',
    },
    highway: {
      networkName: 'Autoroutes',
      speedLimitLabel: '130 km/h (110 wet)',
      shoulderLabel: 'Bande d’arrêt d’urgence',
      mergeSignLabel: 'Cédez-le-passage',
      exitSignLabel: 'Sortie',
      description:
        'T2 dashed insertion line and T3 dissuasion dashes; entering traffic yields at the Cédez-le-passage before merging.',
    },
  },
  ca: {
    countryId: 'ca',
    countryName: 'Canada',
    drivingSide: 'right',
    speedUnit: 'km/h',
    markings: {
      centerlineColor: 'yellow',
      centerlineDash: [16, 16],
      warningDash: [18, 10],
      edgeLineDash: [1000, 0],
      yieldLineStyle: 'shark-teeth',
      crosswalkStyle: 'continental',
      hasBelishaBeacons: false,
      hasApproachDiamonds: false,
      hasZigZagLines: false,
    },
    urbanPriority: {
      rule: 'four-way-stop',
      label: '4-Way All-Way STOP / ARRÊT',
      description:
        'All four approaches stop completely at solid stop bars and proceed in arrival order, yielding to the right on simultaneous arrivals.',
      stopSignText: 'STOP',
    },
    roundabout: {
      circulation: 'counter-clockwise',
      entrySignLabel: 'YIELD',
      priorityLabel: 'Counter-Clockwise Roundabout',
      description:
        'Entering drivers yield to circulating traffic and pedestrians at setback crosswalks, signaling right prior to exit.',
    },
    pedestrian: {
      label: 'Continental Crosswalk & PXO',
      description:
        'Drivers must stop and remain stopped until pedestrians completely clear marked crossovers.',
      signLabel: 'CROSSWALK',
    },
    trafficLights: {
      hasPreGreenRedAmber: false,
      mounting: 'horizontal',
      greenHue: 'emerald',
      permissiveTurnOnRed: true,
      greenTicks: 240,
      amberTicks: 100,
      redAmberTicks: 0,
      allRedTicks: 40,
      description:
        'Green -> Amber -> Red signals; right-turn-on-red permitted after full stop across Canada except on the Island of Montreal.',
    },
    highway: {
      networkName: 'Trans-Canada & Provincial Expressways',
      speedLimitLabel: '100–120 km/h',
      shoulderLabel: 'Right Emergency Shoulder',
      mergeSignLabel: 'MERGE',
      exitSignLabel: 'EXIT / SORTIE',
      description:
        'Yellow median edge, right-side acceleration lanes yielding to mainline flow, and metric km/h signage.',
    },
  },
  au: {
    countryId: 'au',
    countryName: 'Australia',
    drivingSide: 'left',
    speedUnit: 'km/h',
    markings: {
      centerlineColor: 'white',
      centerlineDash: [16, 22],
      warningDash: [20, 8],
      edgeLineDash: [1000, 0],
      yieldLineStyle: 'dashed-bars',
      crosswalkStyle: 'zebra-50cm',
      hasBelishaBeacons: false,
      hasApproachDiamonds: false,
      hasZigZagLines: false,
    },
    urbanPriority: {
      rule: 'major-minor-give-way',
      label: 'Major / Minor Give Way (ARR)',
      description:
        'Left-hand traffic where minor cross streets yield behind Give Way lines to continuing arterial traffic.',
      stopSignText: 'GIVE WAY',
    },
    roundabout: {
      circulation: 'clockwise',
      entrySignLabel: 'GIVE WAY',
      priorityLabel: 'Clockwise Roundabout (ARR Part 9)',
      description:
        'Keep left, give way to all vehicles already circulating clockwise inside the roundabout, and signal left before exiting.',
    },
    pedestrian: {
      label: 'Pedestrian Zebra Crossing (ARR Rule 81)',
      description:
        'Drivers must give way to any pedestrian on or entering a marked zebra crossing.',
      signLabel: 'CROSSING',
    },
    trafficLights: {
      hasPreGreenRedAmber: false,
      mounting: 'vertical',
      greenHue: 'emerald',
      permissiveTurnOnRed: false,
      greenTicks: 240,
      amberTicks: 100,
      redAmberTicks: 0,
      allRedTicks: 40,
      description:
        'Direct Red -> Green -> Yellow -> Red transitions (no Red+Amber phase); left-on-red prohibited unless explicitly posted.',
    },
    highway: {
      networkName: 'National Highway & M-Routes',
      speedLimitLabel: '110 km/h',
      shoulderLabel: 'Left Emergency Lane',
      mergeSignLabel: 'GIVE WAY',
      exitSignLabel: 'EXIT',
      description:
        'Left-hand motorway where lane-ending entry ramps cross a broken line and must give way to all mainline traffic (ARR Rule 148).',
    },
  },
};

export function getCountryRuleset(countryId: string): CountrySimulationRuleset {
  return COUNTRY_SIMULATION_RULESETS[countryId] ?? COUNTRY_SIMULATION_RULESETS.ma;
}
