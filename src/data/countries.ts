export type DrivingSide = 'right' | 'left';
export type SpeedUnit = 'mph' | 'km/h';

export type SignVariant =
  | 'stop-en'
  | 'stop-fr'
  | 'stop-jp'
  | 'yield-us'
  | 'yield-eu'
  | 'yield-au'
  | 'speed-mph-us'
  | 'speed-mph-uk'
  | 'speed-kmh-eu'
  | 'speed-kmh-jp'
  | 'roundabout-blue'
  | 'roundabout-yellow'
  | 'pedestrian-us'
  | 'pedestrian-eu'
  | 'pedestrian-jp'
  | 'no-turn-red'
  | 'autobahn-unrestricted'
  | 'priority-road'
  | 'hook-turn';

export interface RoadSignSpec {
  id: string;
  title: string;
  category: 'Regulatory' | 'Warning' | 'Priority' | 'Highway';
  meaning: string;
  variant: SignVariant;
}

export interface LearningModule {
  id: string;
  title: string;
  topic: 'System Architecture' | 'Intersection Mechanics' | 'Signs & Signals' | 'Driver-Pedestrian Flow';
  summary: string;
  keyTakeaways: string[];
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface OfficialSource {
  agency: string;
  title: string;
  url: string;
}

export interface CountrySimulationConfig {
  drivingSide: DrivingSide;
  centerDividerColor: 'yellow' | 'white';
  crosswalkStyle: 'continental' | 'zebra' | 'japanese' | 'dashed';
  greenLightColor: 'emerald' | 'cyan';
  signalMounting: 'vertical' | 'horizontal';
  permissiveTurnOnRed: boolean;
  turnOnRedLabel: string;
  pedestrianYieldRule: string;
  activeRuleSummary: string;
}

export interface CountryTrafficProfile {
  id: string;
  code: string;
  name: string;
  regionLabel: string;
  drivingSide: DrivingSide;
  speedUnit: SpeedUnit;
  primaryAuthority: string;
  overview: string;
  nationalVsRegional: {
    scopeType: string;
    nationalSummary: string;
    regionalVariations: string[];
  };
  trafficRegulations: {
    summary: string;
    keyRules: string[];
  };
  trafficLightSystem: {
    sequence: string;
    mounting: string;
    greenHue: 'standard' | 'cyan';
    turnOnRedAllowed: boolean;
    turnOnRedRule: string;
    notes: string;
  };
  speedRegulations: {
    urban: string;
    rural: string;
    highway: string;
    notes: string;
  };
  roundaboutRules: {
    circulation: 'Counter-clockwise' | 'Clockwise';
    priority: string;
    signaling: string;
    specialNote: string;
  };
  pedestrianRules: {
    crossingType: string;
    priorityRule: string;
    signalStyle: string;
  };
  roadInfrastructure: {
    centerLineColor: 'yellow' | 'white';
    laneMarkings: string;
    roadDesignNotes: string;
  };
  highwayRegulations: {
    networkName: string;
    maxLimit: string;
    keyRules: string[];
  };
  roadSigns: RoadSignSpec[];
  simulationConfig: CountrySimulationConfig;
  learningModules: LearningModule[];
  quizQuestions: QuizQuestion[];
  officialSources: OfficialSource[];
}

export const COUNTRIES: CountryTrafficProfile[] = [
  {
    id: 'us',
    code: 'US',
    name: 'United States',
    regionLabel: 'North America',
    drivingSide: 'right',
    speedUnit: 'mph',
    primaryAuthority: 'FHWA / State DOTs',
    overview:
      'Operates on right-hand traffic governed by federal MUTCD device standards paired with state-enacted vehicle codes across 50 states.',
    nationalVsRegional: {
      scopeType: 'Federal Standard + State Law',
      nationalSummary:
        'The FHWA Manual on Uniform Traffic Control Devices (MUTCD) standardizes road signs, pavement markings, and traffic signals nationwide.',
      regionalVariations: [
        'Speed limits, right-turn-on-red bans (e.g., New York City), and U-turn rules are set by individual states and municipalities.',
        'Traffic signal mounting varies regionally: overhead horizontal mast arms dominate some southern/western states, while vertical clusters dominate northern corridors.',
      ],
    },
    trafficRegulations: {
      summary: 'Right-hand priority and four-way stop conventions anchor non-signalized urban intersections.',
      keyRules: [
        'At 4-way stops, vehicles proceed in order of arrival; simultaneous arrivals yield to the driver on the right.',
        'Yellow centerlines separate opposing directions of travel; white lines separate same-direction lanes.',
        'Drivers must yield to pedestrians in marked and unmarked crosswalks at intersections.',
      ],
    },
    trafficLightSystem: {
      sequence: 'Green -> Yellow -> Red -> Green',
      mounting: 'Vertical or horizontal overhead mast arms',
      greenHue: 'standard',
      turnOnRedAllowed: true,
      turnOnRedRule: 'Right turn on red permitted after full stop unless posted "NO TURN ON RED" (banned by default in NYC).',
      notes: 'Many urban intersections add Leading Pedestrian Intervals (LPI) giving pedestrians a 3–7 second head start.',
    },
    speedRegulations: {
      urban: '25–35 mph',
      rural: '45–55 mph',
      highway: '65–80 mph (state dependent)',
      notes: 'Limits are set in 5 mph increments based on engineering studies and statutory state caps.',
    },
    roundaboutRules: {
      circulation: 'Counter-clockwise',
      priority: 'Entering traffic yields to vehicles already circulating inside the roundabout.',
      signaling: 'Signal right before exiting; yield markings use triangular shark-teeth pavement symbols.',
      specialNote: 'Crosswalks are typically set back one vehicle length from the yield line with splitter islands.',
    },
    pedestrianRules: {
      crossingType: 'Continental / High-visibility bar crosswalks',
      priorityRule: 'Vehicles must yield to pedestrians inside crosswalks; LPI signals hold turning cars briefly.',
      signalStyle: 'Walking Person (Walk) and Flashing/Steady Upraised Hand (Don’t Walk).',
    },
    roadInfrastructure: {
      centerLineColor: 'yellow',
      laneMarkings: 'Yellow double/dashed centerlines; white lane dividers; white stop bars.',
      roadDesignNotes: 'Wide arterial corridors with dedicated turn pockets and high-visibility continental crosswalks.',
    },
    highwayRegulations: {
      networkName: 'Interstate Highway System',
      maxLimit: '65–85 mph (highest in rural Texas)',
      keyRules: [
        'Keep right except to pass on multi-lane highways in most states.',
        'Move-Over laws require changing lanes or slowing down for stopped emergency vehicles.',
      ],
    },
    roadSigns: [
      {
        id: 'us-stop',
        title: 'STOP (R1-1)',
        category: 'Regulatory',
        meaning: 'Mandatory full stop before the stop bar or crosswalk; yield to cross traffic and pedestrians.',
        variant: 'stop-en',
      },
      {
        id: 'us-yield',
        title: 'YIELD (R1-2)',
        category: 'Priority',
        meaning: 'Slow down and give right-of-way to conflicting traffic or pedestrians before entering.',
        variant: 'yield-us',
      },
      {
        id: 'us-speed',
        title: 'SPEED LIMIT (R2-1)',
        category: 'Regulatory',
        meaning: 'Maximum legal speed in miles per hour under normal driving conditions.',
        variant: 'speed-mph-us',
      },
      {
        id: 'us-ntor',
        title: 'NO TURN ON RED (R10-11)',
        category: 'Regulatory',
        meaning: 'Overrides default state permission; drivers must wait for green before turning right.',
        variant: 'no-turn-red',
      },
    ],
    simulationConfig: {
      drivingSide: 'right',
      centerDividerColor: 'yellow',
      crosswalkStyle: 'continental',
      greenLightColor: 'emerald',
      signalMounting: 'horizontal',
      permissiveTurnOnRed: true,
      turnOnRedLabel: 'Right-turn-on-red permitted after full stop when clear',
      pedestrianYieldRule: 'Drivers yield to pedestrians in continental crosswalks',
      activeRuleSummary: 'Right-hand lanes · Yellow center divider · Permissive right-on-red',
    },
    learningModules: [
      {
        id: 'us-m1',
        title: 'Federal MUTCD vs. State Vehicle Codes',
        topic: 'System Architecture',
        summary: 'How uniform sign shapes and colors coexist with 50 state traffic statutes.',
        keyTakeaways: [
          'Octagons always mean STOP and downward triangles always mean YIELD across every state.',
          'State DOTs and cities customize speed caps, school zone penalties, and turn-on-red bans.',
        ],
      },
      {
        id: 'us-m2',
        title: 'Turn-on-Red & Leading Pedestrian Intervals',
        topic: 'Driver-Pedestrian Flow',
        summary: 'Balancing intersection throughput with vulnerable road user protection.',
        keyTakeaways: [
          'Right-on-red requires a complete stop behind the white stop bar first.',
          'High-pedestrian corridors restrict turn-on-red with R10-11 signs and LPI head starts.',
        ],
      },
    ],
    quizQuestions: [
      {
        id: 'us-q1',
        prompt: 'What color centerline separates opposing traffic directions on U.S. two-way roads?',
        options: ['Yellow', 'White', 'Blue', 'Orange'],
        correctIndex: 0,
        explanation: 'Under the MUTCD, yellow lines always separate traffic moving in opposite directions, while white lines separate same-direction lanes.',
      },
      {
        id: 'us-q2',
        prompt: 'When is a right turn on red generally allowed in the United States?',
        options: [
          'After a complete stop and yielding, unless a sign prohibits it (or in NYC)',
          'Without stopping if no cars are visible',
          'Never under federal law',
          'Only on Interstate highways',
        ],
        correctIndex: 0,
        explanation: 'Most U.S. jurisdictions allow right-turn-on-red after a full stop unless posted with a NO TURN ON RED sign or banned citywide (e.g. New York City).',
      },
      {
        id: 'us-q3',
        prompt: 'Which agency publishes the national Manual on Uniform Traffic Control Devices (MUTCD)?',
        options: ['Federal Highway Administration (FHWA)', 'National Highway Police', 'DVSA', 'NARSA'],
        correctIndex: 0,
        explanation: 'The FHWA maintains the MUTCD as the national standard for signs, signals, and markings.',
      },
    ],
    officialSources: [
      {
        agency: 'FHWA (U.S. DOT)',
        title: 'Manual on Uniform Traffic Control Devices (MUTCD)',
        url: 'https://mutcd.fhwa.dot.gov/',
      },
      {
        agency: 'NHTSA',
        title: 'Road Safety & Pedestrian Regulations',
        url: 'https://www.nhtsa.gov/road-safety/pedestrian-safety',
      },
    ],
  },
  {
    id: 'ma',
    code: 'MA',
    name: 'Morocco',
    regionLabel: 'North Africa',
    drivingSide: 'right',
    speedUnit: 'km/h',
    primaryAuthority: 'NARSA (Code de la Route)',
    overview:
      'Governed nationally by Law 52-05 (Code de la Route) and supervised by NARSA, combining right-hand European-style signage with bilingual Arabic/French legends.',
    nationalVsRegional: {
      scopeType: 'Unified National Code',
      nationalSummary:
        'Law 52-05 applies uniformly across all 12 regions of Morocco, enforced by the Royal Gendarmerie on rural roads and National Security (DGSN) in cities.',
      regionalVariations: [
        'Urban speed ceilings can be reduced locally from 60 km/h to 40 km/h or 50 km/h in school zones, tram corridors (Casablanca/Rabat), and medina perimeters.',
        'Automated speed radar tolerance and electronic intersection enforcement are centrally calibrated by NARSA.',
      ],
    },
    trafficRegulations: {
      summary: 'Right-hand traffic with strict priority-to-the-right (priorité à droite) at unmarked junctions.',
      keyRules: [
        'At intersections lacking traffic lights or priority signs, vehicles approaching from the right have right-of-way.',
        'Active traffic lights always override physical yield/priority signs.',
        'Mandatory seatbelts, hands-free laws, and strict zero-tolerance automated radar enforcement.',
      ],
    },
    trafficLightSystem: {
      sequence: 'Green -> Amber -> Red -> Green',
      mounting: 'Vertical roadside masts + repeaters near stop line',
      greenHue: 'standard',
      turnOnRedAllowed: false,
      turnOnRedRule: 'Turning right on a solid red signal is prohibited unless a dedicated green arrow signal is lit.',
      notes: 'Many urban boulevards pair LED countdown timers or tramway priority signals in Rabat and Casablanca.',
    },
    speedRegulations: {
      urban: '60 km/h (40–50 signed)',
      rural: '100 km/h',
      highway: '120 km/h (Autoroutes)',
      notes: 'Local urban ceilings drop to 40–50 km/h in school or tram zones. Probationary drivers (first 2 years) are restricted to 90 km/h max.',
    },
    roundaboutRules: {
      circulation: 'Counter-clockwise',
      priority: 'Signed carrefours à sens giratoire grant priority to circulating traffic inside the ring.',
      signaling: 'Signal right before exiting; signal left only if moving to inner lanes for a later exit.',
      specialNote: 'Traditional unsigned circles revert to priorité à droite where entering vehicles from the right hold priority.',
    },
    pedestrianRules: {
      crossingType: 'High-contrast white zebra stripes',
      priorityRule: 'Drivers must yield to pedestrians on marked zebra crossings and stop when pedestrian signals show green.',
      signalStyle: 'Red standing / Green walking pedestrian silhouettes.',
    },
    roadInfrastructure: {
      centerLineColor: 'white',
      laneMarkings: 'White broken/solid centerlines; bilingual Arabic-French directional signage.',
      roadDesignNotes: 'Major cities feature dedicated median tramway corridors alongside multi-lane avenues.',
    },
    highwayRegulations: {
      networkName: 'Autoroutes du Maroc (ADM)',
      maxLimit: '120 km/h',
      keyRules: [
        'Minimum speed on left/passing lanes applies; stay in the rightmost lane when not overtaking.',
        'Mandatory toll plazas (Jawaz electronic tag lanes) and regular rest area speed checks.',
      ],
    },
    roadSigns: [
      {
        id: 'ma-stop',
        title: 'STOP (قف)',
        category: 'Regulatory',
        meaning: 'Full stop required at the white line before entering the intersection.',
        variant: 'stop-en',
      },
      {
        id: 'ma-yield',
        title: 'Cédez le passage',
        category: 'Priority',
        meaning: 'Yield to vehicles on the priority road or circulating inside a signed roundabout.',
        variant: 'yield-eu',
      },
      {
        id: 'ma-speed',
        title: 'Urban Limit 60',
        category: 'Regulatory',
        meaning: 'Standard urban speed limit of 60 km/h unless posted lower.',
        variant: 'speed-kmh-eu',
      },
      {
        id: 'ma-roundabout',
        title: 'Sens Giratoire',
        category: 'Priority',
        meaning: 'Circular intersection where entering drivers yield to traffic inside the circle.',
        variant: 'roundabout-blue',
      },
    ],
    simulationConfig: {
      drivingSide: 'right',
      centerDividerColor: 'white',
      crosswalkStyle: 'zebra',
      greenLightColor: 'emerald',
      signalMounting: 'vertical',
      permissiveTurnOnRed: false,
      turnOnRedLabel: 'No turn on red unless a green arrow is active',
      pedestrianYieldRule: 'Drivers yield at white zebra crossings on green pedestrian phase',
      activeRuleSummary: 'Right-hand lanes · White center divider · Strict red stop',
    },
    learningModules: [
      {
        id: 'ma-m1',
        title: 'Law 52-05 & Priority at Roundabouts',
        topic: 'Intersection Mechanics',
        summary: 'Why signage determines whether inside or entering vehicles hold right-of-way.',
        keyTakeaways: [
          'When yield triangles appear at entries (sens giratoire), traffic inside the ring has absolute priority.',
          'Without yield signs at older urban circles, priorité à droite gives entering traffic priority.',
        ],
      },
      {
        id: 'ma-m2',
        title: 'National Speed Tiers & New-Driver Caps',
        topic: 'System Architecture',
        summary: 'How Morocco structures 60 / 100 / 120 km/h tiers across city, rural, and autoroute networks.',
        keyTakeaways: [
          'Probationary license holders carry a "90" sticker and cannot exceed 90 km/h.',
          'Tramway crossings in Casablanca and Rabat always hold absolute priority over motor vehicles.',
        ],
      },
    ],
    quizQuestions: [
      {
        id: 'ma-q1',
        prompt: 'What is the standard speed limit on Moroccan motorways (Autoroutes) for experienced drivers?',
        options: ['120 km/h', '100 km/h', '130 km/h', '110 km/h'],
        correctIndex: 0,
        explanation: 'Under Law 52-05, the standard maximum limit on Moroccan motorways is 120 km/h (and 90 km/h for probationary license holders).',
      },
      {
        id: 'ma-q2',
        prompt: 'Who has priority at a Moroccan roundabout equipped with triangular Yield signs at its entrances?',
        options: [
          'Vehicles already circulating inside the roundabout',
          'Vehicles entering from the right',
          'Whichever vehicle is larger',
          'No priority rule applies',
        ],
        correctIndex: 0,
        explanation: 'Article 78 specifies that at signed carrefours à sens giratoire, circulating vehicles inside the ring hold priority over entering traffic.',
      },
      {
        id: 'ma-q3',
        prompt: 'What is the standard default urban speed limit in built-up Moroccan cities unless signed lower?',
        options: ['60 km/h', '50 km/h', '40 km/h', '70 km/h'],
        correctIndex: 0,
        explanation: 'Morocco’s standard built-up urban ceiling is 60 km/h, frequently signed down to 40 or 50 km/h on city arterials.',
      },
    ],
    officialSources: [
      {
        agency: 'NARSA',
        title: 'Agence Nationale de la Sécurité Routière — Code de la Route',
        url: 'https://www.narsa.ma/',
      },
      {
        agency: 'Ministry of Transport and Logistics',
        title: 'Road Infrastructure & Traffic Safety Regulations',
        url: 'https://www.transport.gov.ma/',
      },
    ],
  },
  {
    id: 'uk',
    code: 'GB',
    name: 'United Kingdom',
    regionLabel: 'Europe',
    drivingSide: 'left',
    speedUnit: 'mph',
    primaryAuthority: 'Department for Transport (Highway Code)',
    overview:
      'Operates left-hand traffic governed by The Highway Code across Great Britain, featuring amber pre-green warning phases, Belisha beacon zebra crossings, and clockwise roundabouts.',
    nationalVsRegional: {
      scopeType: 'National Code + Devolved Speeds',
      nationalSummary:
        'The Highway Code sets uniform left-hand driving rules, signal phases, and sign designs across England, Scotland, and Wales (with a parallel code in Northern Ireland).',
      regionalVariations: [
        'Wales introduced a default 20 mph limit on restricted (street-lit) residential roads in 2023, compared with 30 mph default in England and Scotland.',
        'London enforces Congestion Charge and Ultra Low Emission Zone (ULEZ) restrictions alongside extensive 20 mph borough limits.',
      ],
    },
    trafficRegulations: {
      summary: 'Left-hand lanes with a formal Hierarchy of Road Users prioritizing pedestrians and cyclists.',
      keyRules: [
        'Rule H2 requires drivers turning into or out of junctions to give way to pedestrians crossing or waiting to cross.',
        'Four-phase traffic lights include a Red+Amber preparation phase before Green.',
        'Zig-zag white lines around crossings prohibit parking and overtaking.',
      ],
    },
    trafficLightSystem: {
      sequence: 'Red -> Red + Amber -> Green -> Amber -> Red',
      mounting: 'Vertical roadside posts on near and far sides',
      greenHue: 'standard',
      turnOnRedAllowed: false,
      turnOnRedRule: 'Left turn on red is strictly prohibited unless a dedicated green filter arrow is illuminated.',
      notes: 'Red + Amber precedes Green as a prepare-to-go phase unique compared to North America.',
    },
    speedRegulations: {
      urban: '30 mph (20 mph default in Wales)',
      rural: '60 mph (single carriageway)',
      highway: '70 mph (motorways & dual carriageways)',
      notes: 'Street lighting without repeater signs indicates a restricted road (30 mph / 20 mph in Wales).',
    },
    roundaboutRules: {
      circulation: 'Clockwise',
      priority: 'Give way to traffic approaching from your right already on the roundabout.',
      signaling: 'Signal left after passing the exit before yours; signal right on approach if turning past straight ahead.',
      specialNote: 'Mini-roundabouts use painted central circles and follow the same clockwise give-way-to-right discipline.',
    },
    pedestrianRules: {
      crossingType: 'Zebra (Belisha beacons), Pelican, Puffin, and Toucan crossings',
      priorityRule: 'Drivers must stop for pedestrians on Zebra crossings and obey Rule H2 at side-road turns.',
      signalStyle: 'Puffin crossings use kerbside sensors and near-side indicators to extend crossing clearance dynamically.',
    },
    roadInfrastructure: {
      centerLineColor: 'white',
      laneMarkings: 'White broken centerlines; white zig-zags near pedestrian crossings; yellow boxes at busy junctions.',
      roadDesignNotes: 'Box junctions marked with yellow diagonal grids prohibit entering unless your exit is clear.',
    },
    highwayRegulations: {
      networkName: 'National Motorways (M-Network)',
      maxLimit: '70 mph',
      keyRules: [
        'Keep in the left lane except when overtaking; middle/right-lane hogging is an offence.',
        'Red X gantries on Smart Motorways indicate a legally closed lane.',
      ],
    },
    roadSigns: [
      {
        id: 'uk-stop',
        title: 'STOP',
        category: 'Regulatory',
        meaning: 'Mandatory stop at the solid white line regardless of visibility.',
        variant: 'stop-en',
      },
      {
        id: 'uk-give-way',
        title: 'GIVE WAY',
        category: 'Priority',
        meaning: 'Give priority to conflicting traffic at junctions and roundabouts.',
        variant: 'yield-eu',
      },
      {
        id: 'uk-speed',
        title: '30 mph Limit',
        category: 'Regulatory',
        meaning: 'Maximum legal speed in miles per hour on urban restricted roads.',
        variant: 'speed-mph-uk',
      },
      {
        id: 'uk-roundabout',
        title: 'Mini-Roundabout',
        category: 'Priority',
        meaning: 'Clockwise circular junction; give way to traffic from the right.',
        variant: 'roundabout-blue',
      },
    ],
    simulationConfig: {
      drivingSide: 'left',
      centerDividerColor: 'white',
      crosswalkStyle: 'dashed',
      greenLightColor: 'emerald',
      signalMounting: 'vertical',
      permissiveTurnOnRed: false,
      turnOnRedLabel: 'Left-on-red prohibited without dedicated green filter arrow',
      pedestrianYieldRule: 'Rule H2: turning vehicles yield to waiting & crossing pedestrians',
      activeRuleSummary: 'Left-hand lanes · White center divider · Clockwise roundabouts',
    },
    learningModules: [
      {
        id: 'uk-m1',
        title: 'Left-Hand Geometry & Clockwise Roundabouts',
        topic: 'Intersection Mechanics',
        summary: 'Understanding how driving on the left reverses approach lanes, turn arcs, and give-way scanning.',
        keyTakeaways: [
          'In left-hand traffic, left turns are tight kerb-hugging arcs while right turns cross opposing flow.',
          'At roundabouts, drivers look right and circulate clockwise.',
        ],
      },
      {
        id: 'uk-m2',
        title: 'Zebra, Pelican & Puffin Crossings',
        topic: 'Driver-Pedestrian Flow',
        summary: 'How the UK pairs passive striped crossings with sensor-assisted signal crossings.',
        keyTakeaways: [
          'Flashing amber on a Pelican crossing lets drivers proceed only if no pedestrian remains on the crossing.',
          'Zig-zag markings forbid overtaking the lead vehicle waiting at a crossing.',
        ],
      },
    ],
    quizQuestions: [
      {
        id: 'uk-q1',
        prompt: 'In which direction does traffic circulate inside a UK roundabout?',
        options: ['Clockwise (yielding to the right)', 'Counter-clockwise (yielding to the left)', 'Either direction depending on lane', 'Straight across the center'],
        correctIndex: 0,
        explanation: 'Because the UK drives on the left, traffic circulates clockwise around roundabouts and yields to vehicles approaching from the right.',
      },
      {
        id: 'uk-q2',
        prompt: 'What is the default speed limit in built-up residential areas in Wales unless signed otherwise?',
        options: ['20 mph', '30 mph', '40 mph', '25 mph'],
        correctIndex: 0,
        explanation: 'While England and Scotland use 30 mph as the default restricted road limit, Wales lowered its default built-up limit to 20 mph.',
      },
      {
        id: 'uk-q3',
        prompt: 'Are drivers in the UK permitted to turn left on a standard red traffic light?',
        options: ['No, unless a green filter arrow is lit', 'Yes, after a full stop', 'Yes, outside London', 'Only on Sundays'],
        correctIndex: 0,
        explanation: 'The UK prohibits turning on a solid red signal; drivers may proceed only when a green light or green filter arrow shows.',
      },
    ],
    officialSources: [
      {
        agency: 'GOV.UK / Department for Transport',
        title: 'The Highway Code',
        url: 'https://www.gov.uk/guidance/the-highway-code',
      },
      {
        agency: 'GOV.UK',
        title: 'Know Your Traffic Signs',
        url: 'https://www.gov.uk/government/publications/know-your-traffic-signs',
      },
    ],
  },
  {
    id: 'jp',
    code: 'JP',
    name: 'Japan',
    regionLabel: 'East Asia',
    drivingSide: 'left',
    speedUnit: 'km/h',
    primaryAuthority: 'National Police Agency (NPA)',
    overview:
      'Operates disciplined left-hand traffic under the Road Traffic Act, recognizable for horizontal signals with blue-green ("ao") go lenses, mandatory railway stops, and high pedestrian protection.',
    nationalVsRegional: {
      scopeType: 'National Law + Prefectural Signage',
      nationalSummary:
        'Japan’s Road Traffic Act establishes uniform national driving-on-the-left laws, statutory speed ceilings, and zero-tolerance impaired driving rules.',
      regionalVariations: [
        'Prefectural Public Safety Commissions post lower urban speed zones (typically 30–50 km/h on city streets vs. the 60 km/h statutory national default).',
        'Select expressway corridors (such as parts of Tohoku and Shin-Tomei) raise the standard 100 km/h expressway ceiling to 120 km/h.',
      ],
    },
    trafficRegulations: {
      summary: 'Left-hand traffic with mandatory full stops at railway crossings and inverted-triangle Tomare stop signs.',
      keyRules: [
        'Drivers must come to a complete stop before every railway crossing (fumikiri) even when gates are open.',
        'No turn-on-red is permitted unless a specific green directional arrow or white "Left Turn Allowed" sign applies.',
        'At narrow unsigned intersections, vehicles on the wider road have priority; otherwise yield to traffic from the left.',
      ],
    },
    trafficLightSystem: {
      sequence: 'Ao (Blue-Green) -> Yellow -> Red -> Ao',
      mounting: 'Horizontal rectangular housings (Green/Ao on left, Red on right)',
      greenHue: 'cyan',
      turnOnRedAllowed: false,
      turnOnRedRule: 'No turn on red unless a green arrow lamp or special white directional plate permits left turns.',
      notes: 'Japanese "ao-shingō" lenses sit toward the blue-teal end of green to preserve historical terminology.',
    },
    speedRegulations: {
      urban: '30–50 km/h (posted locally)',
      rural: '60 km/h (statutory default)',
      highway: '100 km/h (up to 120 km/h on select expressways)',
      notes: 'Unposted open roads default to 60 km/h under national statute.',
    },
    roundaboutRules: {
      circulation: 'Clockwise',
      priority: 'Traffic already circulating clockwise inside the roundabout has strict right-of-way.',
      signaling: 'Signal left just before leaving your desired exit.',
      specialNote: 'Introduced legally in 2014 as an earthquake-resilient alternative to powered traffic signals.',
    },
    pedestrianRules: {
      crossingType: 'Ladder crosswalks + scramble crossings (e.g., Shibuya)',
      priorityRule: 'Strict legal obligation to stop before any crosswalk if a pedestrian is crossing or clearly intends to cross.',
      signalStyle: 'Green walking figure accompanied by bird-chirp or melody acoustic cues for visually impaired pedestrians.',
    },
    roadInfrastructure: {
      centerLineColor: 'white',
      laneMarkings: 'White center dashes (orange solid lines prohibit passing); diamond pavement warnings before crosswalks.',
      roadDesignNotes: 'White painted diamonds warn drivers ahead of pedestrian crossings; rumble/green school zones protect foot traffic.',
    },
    highwayRegulations: {
      networkName: 'National Expressways (NEXCO)',
      maxLimit: '100 km/h (120 km/h on designated sections)',
      keyRules: [
        'Minimum speed of 50 km/h applies on main expressways.',
        'ETC electronic tolling lanes separate cash and automated vehicles at interchanges.',
      ],
    },
    roadSigns: [
      {
        id: 'jp-stop',
        title: '止まれ (TOMARE)',
        category: 'Regulatory',
        meaning: 'Inverted red triangle requiring a complete stop before the stop line.',
        variant: 'stop-jp',
      },
      {
        id: 'jp-speed',
        title: 'Speed Limit 40',
        category: 'Regulatory',
        meaning: 'Circular red-ringed limit indicating maximum speed in km/h.',
        variant: 'speed-kmh-jp',
      },
      {
        id: 'jp-ped',
        title: 'Pedestrian Crossing',
        category: 'Warning',
        meaning: 'Blue square sign marking an official pedestrian crosswalk.',
        variant: 'pedestrian-jp',
      },
      {
        id: 'jp-roundabout',
        title: 'Roundabout',
        category: 'Priority',
        meaning: 'Clockwise circular intersection; circulating traffic holds priority.',
        variant: 'roundabout-blue',
      },
    ],
    simulationConfig: {
      drivingSide: 'left',
      centerDividerColor: 'white',
      crosswalkStyle: 'japanese',
      greenLightColor: 'cyan',
      signalMounting: 'horizontal',
      permissiveTurnOnRed: false,
      turnOnRedLabel: 'Turn on red prohibited without arrow signal or white exemption plate',
      pedestrianYieldRule: 'Mandatory stop when pedestrians are waiting at or inside crosswalks',
      activeRuleSummary: 'Left-hand lanes · Cyan-green ao signals · Strict crosswalk stops',
    },
    learningModules: [
      {
        id: 'jp-m1',
        title: 'Why Japan Uses Inverted-Triangle Stops & Blue-Green Signals',
        topic: 'Signs & Signals',
        summary: 'Design choices in Japanese traffic engineering that stand out globally.',
        keyTakeaways: [
          'The downward red triangle labeled 止まれ (Tomare) serves as Japan’s STOP sign.',
          'Horizontal traffic lights mount the blue-green go lens on the left and red on the right so snow accumulation causes less confusion.',
        ],
      },
      {
        id: 'jp-m2',
        title: 'Scramble Crossings & Pedestrian Priority',
        topic: 'Driver-Pedestrian Flow',
        summary: 'How Japanese cities separate all vehicle phases from diagonal pedestrian bursts.',
        keyTakeaways: [
          'During an all-red vehicle hold, pedestrians cross diagonally across the entire intersection.',
          'White diamond pavement markings alert drivers 30–50m before an uncontrolled crosswalk.',
        ],
      },
    ],
    quizQuestions: [
      {
        id: 'jp-q1',
        prompt: 'What shape is Japan’s mandatory STOP sign ("止まれ / Tomare")?',
        options: ['Inverted red triangle', 'Red octagon', 'Yellow diamond', 'Blue circle'],
        correctIndex: 0,
        explanation: 'Unlike most countries that use an octagon, Japan uses a red inverted triangle with white text reading 止まれ (and STOP).',
      },
      {
        id: 'jp-q2',
        prompt: 'Which side of the road do vehicles drive on in Japan?',
        options: ['Left side', 'Right side', 'Depends on prefecture', 'Right on expressways, left in cities'],
        correctIndex: 0,
        explanation: 'Japan drives on the left nationwide and circulates clockwise in roundabouts.',
      },
      {
        id: 'jp-q3',
        prompt: 'What must Japanese drivers do before crossing any railway crossing (fumikiri), even if the gates are raised?',
        options: ['Come to a complete stop and look both ways', 'Slow down to 30 km/h only', 'Sound the horn and proceed', 'Continue at posted speed'],
        correctIndex: 0,
        explanation: 'Japan’s Road Traffic Act requires a complete stop before every railway crossing unless controlled by an active green traffic light.',
      },
    ],
    officialSources: [
      {
        agency: 'National Police Agency (Japan)',
        title: 'Traffic Bureau — Traffic Rules & Safety Guides',
        url: 'https://www.npa.go.jp/english/bureau/traffic/index.html',
      },
      {
        agency: 'Japan Automobile Federation (JAF)',
        title: 'Rules of the Road in Japan',
        url: 'https://english.jaf.or.jp/driving-in-japan/traffic-rules',
      },
    ],
  },
  {
    id: 'de',
    code: 'DE',
    name: 'Germany',
    regionLabel: 'Europe',
    drivingSide: 'right',
    speedUnit: 'km/h',
    primaryAuthority: 'BMDV (StVO)',
    overview:
      'Regulated by the federal Straßenverkehrs-Ordnung (StVO), pairing strict urban speed and zebra-crossing compliance with Autobahn stretches governed by a 130 km/h advisory speed.',
    nationalVsRegional: {
      scopeType: 'Uniform Federal StVO',
      nationalSummary:
        'The federal StVO sets identical traffic laws, sign codes, and Autobahn advisory rules across all 16 German states (Bundesländer).',
      regionalVariations: [
        'Federal states and municipalities install local posted speed caps (30 km/h residential zones, environmental Low Emission Zones, and variable Autobahn gantry limits).',
        'Variable electronic speed limits automatically tighten during wet roads, rush hour, or low visibility (< 50m visibility mandates 50 km/h nationwide).',
      ],
    },
    trafficRegulations: {
      summary: 'Right-hand traffic anchored by Rechts-vor-Links (right-before-left) and strict lane discipline.',
      keyRules: [
        'At unsigned intersections (including Tempo 30 zones), drivers yield to traffic coming from the right.',
        'Rechtsfahrgebot: drivers must keep right on multi-lane roads and never pass on the right.',
        'Rettungsgasse: during traffic jams on highways, drivers must form an emergency corridor between the leftmost and adjacent lanes.',
      ],
    },
    trafficLightSystem: {
      sequence: 'Red -> Red + Amber -> Green -> Amber -> Red',
      mounting: 'Vertical masts before and above lanes',
      greenHue: 'standard',
      turnOnRedAllowed: false,
      turnOnRedRule: 'Right turn on red is forbidden unless a fixed metal green arrow sign (Grünpfeil) is mounted beside the red lens (after full stop).',
      notes: 'Includes a short Red + Amber transition before Green to smooth manual-gear departures.',
    },
    speedRegulations: {
      urban: '50 km/h (30 km/h in residential zones)',
      rural: '100 km/h',
      highway: '130 km/h advisory (no blanket limit where unrestricted)',
      notes: 'Exceeding 130 km/h on unrestricted Autobahn segments can trigger shared civil liability (Teilhaftung) in a crash.',
    },
    roundaboutRules: {
      circulation: 'Counter-clockwise',
      priority: 'With blue Sign 215 + Yield Sign 205, circulating vehicles hold right-of-way.',
      signaling: 'Do not signal when entering; signal right only when exiting the roundabout.',
      specialNote: 'Stopping or reversing inside a roundabout is strictly prohibited.',
    },
    pedestrianRules: {
      crossingType: 'Zebrastreifen (Sign 293)',
      priorityRule: 'Drivers must slow and stop if necessary for pedestrians waiting to cross or walking across a Zebrastreifen; overtaking near a crossing is banned.',
      signalStyle: 'Iconic Ampelmännchen / pedestrian red-green signals.',
    },
    roadInfrastructure: {
      centerLineColor: 'white',
      laneMarkings: 'White center dashes and stop bars; yellow temporary markings override white lines in roadworks.',
      roadDesignNotes: 'Diamond yellow-and-white Priority Road signs mark urban arterials where cross streets must yield.',
    },
    highwayRegulations: {
      networkName: 'Bundesautobahn',
      maxLimit: '130 km/h advisory (posted limits where signed)',
      keyRules: [
        'Vehicles must be capable of exceeding 60 km/h to enter an Autobahn.',
        'Strict formation of an emergency lane (Rettungsgasse) during congestion.',
      ],
    },
    roadSigns: [
      {
        id: 'de-stop',
        title: 'STOP (Zeichen 206)',
        category: 'Regulatory',
        meaning: 'Full stop at the line; yield to cross traffic.',
        variant: 'stop-en',
      },
      {
        id: 'de-priority',
        title: 'Vorfahrtstraße (306)',
        category: 'Priority',
        meaning: 'You are on a priority road and hold right-of-way at intersections until cancelled.',
        variant: 'priority-road',
      },
      {
        id: 'de-roundabout',
        title: 'Kreisverkehr (215)',
        category: 'Priority',
        meaning: 'Mandatory counter-clockwise roundabout; yield on entry when paired with Sign 205.',
        variant: 'roundabout-blue',
      },
      {
        id: 'de-autobahn',
        title: 'End of All Restrictions (282)',
        category: 'Highway',
        meaning: 'Cancels earlier posted limits; 130 km/h advisory speed applies on Autobahn.',
        variant: 'autobahn-unrestricted',
      },
    ],
    simulationConfig: {
      drivingSide: 'right',
      centerDividerColor: 'white',
      crosswalkStyle: 'zebra',
      greenLightColor: 'emerald',
      signalMounting: 'vertical',
      permissiveTurnOnRed: false,
      turnOnRedLabel: 'Right-on-red banned unless Grünpfeil plate is mounted',
      pedestrianYieldRule: 'Absolute yield at Zebrastreifen; no overtaking near crosswalks',
      activeRuleSummary: 'Right-hand lanes · White center divider · Red+Amber pre-green',
    },
    learningModules: [
      {
        id: 'de-m1',
        title: 'Advisory 130 km/h & Autobahn Discipline',
        topic: 'System Architecture',
        summary: 'Why Germany pairs unrestricted sections with strict lane discipline and shared liability.',
        keyTakeaways: [
          '130 km/h is a legal recommendation (Richtgeschwindigkeit), not a statutory limit on open sections.',
          'Strict Rechtsfahrgebot (keep right) and Rettungsgasse keep high-speed lanes predictable.',
        ],
      },
      {
        id: 'de-m2',
        title: 'German Roundabout Signaling',
        topic: 'Intersection Mechanics',
        summary: 'Clear single-signal protocol at Kreisverkehr intersections.',
        keyTakeaways: [
          'Never use a left indicator on entry—only indicate right immediately before taking your exit.',
          'Yellow diamond Priority Road signs suspend the default right-before-left rule.',
        ],
      },
    ],
    quizQuestions: [
      {
        id: 'de-q1',
        prompt: 'When entering a German roundabout (Kreisverkehr), which turn signal should you activate?',
        options: ['None on entry; signal right only when exiting', 'Left signal on entry', 'Hazard lights', 'Right signal before entering and throughout'],
        correctIndex: 0,
        explanation: 'Under the StVO, drivers must not signal when entering a roundabout and must signal right before leaving it.',
      },
      {
        id: 'de-q2',
        prompt: 'What is the legal status of 130 km/h on unrestricted sections of the German Autobahn?',
        options: ['An advisory recommended speed (Richtgeschwindigkeit)', 'An absolute federal cap with automatic fines', 'Only for heavy trucks', 'Minimum required speed'],
        correctIndex: 0,
        explanation: '130 km/h is a recommended advisory speed on unrestricted Autobahn sections, though exceeding it can affect civil liability in an accident.',
      },
      {
        id: 'de-q3',
        prompt: 'What does a yellow-and-white diamond sign (Zeichen 306) tell a driver?',
        options: ['You are on a Priority Road with right-of-way at upcoming intersections', 'Hospital zone ahead', 'Mandatory 30 km/h limit', 'End of highway'],
        correctIndex: 0,
        explanation: 'Sign 306 designates a Vorfahrtstraße (Priority Road), giving you right-of-way over intersecting side streets.',
      },
    ],
    officialSources: [
      {
        agency: 'BMDV (Federal Ministry for Digital and Transport)',
        title: 'Road Traffic Regulations (StVO)',
        url: 'https://bmdv.bund.de/EN/Topics/Mobility/Road/road.html',
      },
      {
        agency: 'Federal Highway Research Institute (BASt)',
        title: 'German Highway Safety Standards',
        url: 'https://www.bast.de/EN/Home/home_node.html',
      },
    ],
  },
  {
    id: 'fr',
    code: 'FR',
    name: 'France',
    regionLabel: 'Europe',
    drivingSide: 'right',
    speedUnit: 'km/h',
    primaryAuthority: 'Sécurité Routière (Code de la route)',
    overview:
      'Governed nationally by the French Code de la route, blending weather-sensitive speed tiers, widespread carrefours à sens giratoire, and classic priorité à droite rules.',
    nationalVsRegional: {
      scopeType: 'National Code + Departmental Adjustments',
      nationalSummary:
        'The Code de la route establishes national right-hand rules, rain-adjusted speed limits, and Crit’Air urban emissions stickers.',
      regionalVariations: [
        'While the national secondary two-way road limit dropped to 80 km/h in 2018, individual départements may restore 90 km/h on selected signed corridors.',
        'Paris and several major cities enforce 30 km/h default urban speeds and Crit’Air low-emission zones.',
      ],
    },
    trafficRegulations: {
      summary: 'Right-hand driving with default priorité à droite whenever intersections lack yield or priority signs.',
      keyRules: [
        'At unmarked crossings, yield to vehicles approaching from the right.',
        'Speed limits drop automatically during rain or reduced visibility (< 50m drops all roads including motorways to 50 km/h).',
        'Probationary drivers (first 2–3 years) follow stricter speed caps.',
      ],
    },
    trafficLightSystem: {
      sequence: 'Green -> Amber -> Red -> Green',
      mounting: 'Vertical primary pole + small low-mounted repeater light for stopped lead cars',
      greenHue: 'standard',
      turnOnRedAllowed: false,
      turnOnRedRule: 'No turn on red for motor vehicles unless a flashing yellow arrow signal authorizes caution turns (note: cyclists may have M12 exemption plates).',
      notes: 'Low miniature repeater lights at eye level help drivers stopped right at the stop bar see signal changes.',
    },
    speedRegulations: {
      urban: '50 km/h (30 km/h in central Paris/city zones)',
      rural: '80 km/h (90 km/h in select départements)',
      highway: '130 km/h dry / 110 km/h wet',
      notes: 'Dual carriageways drop from 110 km/h dry to 100 km/h in rain.',
    },
    roundaboutRules: {
      circulation: 'Counter-clockwise',
      priority: 'Carrefours à sens giratoire (with Cédez-le-passage signs) grant priority to circulating traffic inside.',
      signaling: 'Signal left if taking an exit beyond straight ahead, then switch to right indicator before exiting.',
      specialNote: 'Rare traditional ronds-points without yield signs follow priorité à droite—entering drivers hold priority.',
    },
    pedestrianRules: {
      crossingType: 'Passages piétons (white bars)',
      priorityRule: 'Drivers must yield to any pedestrian clearly intending to cross at a marked crossing or within 50m if no crossing exists.',
      signalStyle: 'Red/green pedestrian figures with audible street cues in urban hubs.',
    },
    roadInfrastructure: {
      centerLineColor: 'white',
      laneMarkings: 'White broken/solid centerlines; dedicated bus/bike corridors and M12 cyclist yield-on-red plates.',
      roadDesignNotes: 'France operates over 40,000 roundabouts—more per capita than almost any nation.',
    },
    highwayRegulations: {
      networkName: 'Autoroutes',
      maxLimit: '130 km/h (110 km/h in rain)',
      keyRules: [
        'Mandatory safety vest and warning triangle inside every vehicle.',
        'Minimum 80 km/h required in the leftmost passing lane during normal traffic.',
      ],
    },
    roadSigns: [
      {
        id: 'fr-stop',
        title: 'STOP',
        category: 'Regulatory',
        meaning: 'Mandatory stop at the white bar; yield to both directions.',
        variant: 'stop-en',
      },
      {
        id: 'fr-yield',
        title: 'Cédez le passage',
        category: 'Priority',
        meaning: 'Give way to traffic on the intersecting road or inside a roundabout.',
        variant: 'yield-eu',
      },
      {
        id: 'fr-speed',
        title: '50 Urban Limit',
        category: 'Regulatory',
        meaning: 'Standard built-up area ceiling (50 km/h) triggered by town-entry nameplates.',
        variant: 'speed-kmh-eu',
      },
      {
        id: 'fr-roundabout',
        title: 'Sens Giratoire',
        category: 'Priority',
        meaning: 'Counter-clockwise roundabout where drivers inside the ring hold priority.',
        variant: 'roundabout-blue',
      },
    ],
    simulationConfig: {
      drivingSide: 'right',
      centerDividerColor: 'white',
      crosswalkStyle: 'zebra',
      greenLightColor: 'emerald',
      signalMounting: 'vertical',
      permissiveTurnOnRed: false,
      turnOnRedLabel: 'Red requires full stop for cars; cyclists follow M12 plates if signed',
      pedestrianYieldRule: 'Drivers yield to pedestrians stepping toward or inside passages piétons',
      activeRuleSummary: 'Right-hand lanes · Weather-tiered speeds · Sens giratoire priority',
    },
    learningModules: [
      {
        id: 'fr-m1',
        title: 'Rain-Sensitive Speed Limits & Départements',
        topic: 'System Architecture',
        summary: 'How French limits adapt immediately to weather and local road authorities.',
        keyTakeaways: [
          '130 km/h on Autoroutes drops automatically to 110 km/h whenever rain falls.',
          'Secondary two-way roads default to 80 km/h unless a département posts 90 km/h.',
        ],
      },
      {
        id: 'fr-m2',
        title: 'Sens Giratoire vs. Rond-Point',
        topic: 'Intersection Mechanics',
        summary: 'Two French circular intersections with opposite priority rules.',
        keyTakeaways: [
          'Modern carrefours à sens giratoire place Cédez-le-passage signs at entries so circulating traffic wins.',
          'Historic ronds-points (like Place Charles de Gaulle) lack yield signs and apply priorité à droite.',
        ],
      },
    ],
    quizQuestions: [
      {
        id: 'fr-q1',
        prompt: 'What happens to France’s 130 km/h Autoroute speed limit when it rains?',
        options: ['It drops automatically to 110 km/h', 'It stays 130 km/h unless posted', 'It drops to 80 km/h', 'It increases to 140 km/h'],
        correctIndex: 0,
        explanation: 'Under the Code de la route, motorway speed limits reduce from 130 km/h to 110 km/h during rain.',
      },
      {
        id: 'fr-q2',
        prompt: 'At an unsigned urban French intersection with no lights or signs, who holds priority?',
        options: ['Vehicles approaching from your right (priorité à droite)', 'Vehicles on the wider street', 'Vehicles approaching from the left', 'Whoever arrives first'],
        correctIndex: 0,
        explanation: 'Priorité à droite is the universal default at unsigned French intersections.',
      },
      {
        id: 'fr-q3',
        prompt: 'How are modern French roundabouts (carrefours à sens giratoire) distinguished from traditional ronds-points?',
        options: ['Yield signs (Cédez-le-passage) at entries giving priority to inside traffic', 'Traffic circulates clockwise', 'Yellow diamond signs in the center', 'No lane markings'],
        correctIndex: 0,
        explanation: 'Cédez-le-passage signs at each entrance signal that traffic already inside the ring holds priority.',
      },
    ],
    officialSources: [
      {
        agency: 'Sécurité Routière (French Government)',
        title: 'Code de la route & Speed Regulations',
        url: 'https://www.securite-routiere.gouv.fr/',
      },
      {
        agency: 'Légifrance',
        title: 'Official Code de la route Text',
        url: 'https://www.legifrance.gouv.fr/',
      },
    ],
  },
  {
    id: 'ca',
    code: 'CA',
    name: 'Canada',
    regionLabel: 'North America',
    drivingSide: 'right',
    speedUnit: 'km/h',
    primaryAuthority: 'Transport Canada / Provincial Ministries',
    overview:
      'Combines North American right-hand road geometry and yellow center dividers with metric km/h limits and distinct provincial highway traffic acts.',
    nationalVsRegional: {
      scopeType: 'Federal Vehicle Standards + Provincial Traffic Acts',
      nationalSummary:
        'Transport Canada sets national vehicle safety standards while each of the 10 provinces and 3 territories legislates its own Highway Traffic Act and road signage.',
      regionalVariations: [
        'Right-turn-on-red is legal across Canada EXCEPT on the entire Island of Montreal in Quebec, where it is strictly banned.',
        'Bilingual English/French signage is standard in Quebec, New Brunswick, and Ottawa; flashing green signals signify protected left turns in BC vs. advance phases in some older Ontario setups.',
      ],
    },
    trafficRegulations: {
      summary: 'Metric North American right-hand system with provincial rules on winter tires and distracted driving.',
      keyRules: [
        '4-way stops follow arrival order, yielding to the vehicle on the right upon tie.',
        'Stop for school buses displaying flashing red lights in both directions (unless divided by a physical median).',
        'Winter tires are legally mandatory during winter months in Quebec and on designated BC highways.',
      ],
    },
    trafficLightSystem: {
      sequence: 'Green -> Amber -> Red -> Green',
      mounting: 'Horizontal or vertical overhead mast arms',
      greenHue: 'standard',
      turnOnRedAllowed: true,
      turnOnRedRule: 'Right-on-red allowed after full stop nationwide EXCEPT on the Island of Montreal.',
      notes: 'Pedestrian countdown timers and protected green left-turn arrows are widespread in urban centers.',
    },
    speedRegulations: {
      urban: '30–50 km/h',
      rural: '80 km/h',
      highway: '100–120 km/h (province dependent)',
      notes: 'British Columbia reaches 120 km/h on select divided rural highways; Ontario and Quebec cap standard expressways at 100–110 km/h.',
    },
    roundaboutRules: {
      circulation: 'Counter-clockwise',
      priority: 'Entering vehicles yield to traffic already inside the roundabout.',
      signaling: 'Signal right before exiting; large trucks may straddle lanes inside multi-lane roundabouts.',
      specialNote: 'Yield to pedestrians at entry and exit crosswalks set back from the circulating ring.',
    },
    pedestrianRules: {
      crossingType: 'Continental crosswalks & Pedestrian Crossovers (PXOs)',
      priorityRule: 'Drivers must stop and stay stopped until pedestrians clear marked crossovers in Ontario/BC.',
      signalStyle: 'White Walking Person / Orange Hand with countdown timers.',
    },
    roadInfrastructure: {
      centerLineColor: 'yellow',
      laneMarkings: 'Yellow centerlines separating opposing flows; white lane lines; metric speed signs.',
      roadDesignNotes: 'Built for heavy snow clearance with reflective pavement markers and high-visibility overhead signage.',
    },
    highwayRegulations: {
      networkName: 'Trans-Canada & Provincial Expressways (400-Series / Autoroutes)',
      maxLimit: '100–120 km/h',
      keyRules: [
        'Slow down and move over a lane for stopped emergency vehicles and tow trucks with flashing lights.',
        'HOV (High Occupancy Vehicle) lanes use diamond markings on major commuter expressways.',
      ],
    },
    roadSigns: [
      {
        id: 'ca-stop',
        title: 'STOP / ARRÊT',
        category: 'Regulatory',
        meaning: 'Complete stop at the stop line; bilingual in French/bilingual provinces.',
        variant: 'stop-fr',
      },
      {
        id: 'ca-yield',
        title: 'YIELD',
        category: 'Priority',
        meaning: 'Yield right-of-way to conflicting cross traffic or circulating vehicles.',
        variant: 'yield-us',
      },
      {
        id: 'ca-speed',
        title: 'MAXIMUM 50 km/h',
        category: 'Regulatory',
        meaning: 'Maximum legal speed in metric kilometers per hour.',
        variant: 'speed-kmh-eu',
      },
      {
        id: 'ca-ntor',
        title: 'No Right Turn on Red',
        category: 'Regulatory',
        meaning: 'Prohibits turning right on red (island-wide rule across Montreal).',
        variant: 'no-turn-red',
      },
    ],
    simulationConfig: {
      drivingSide: 'right',
      centerDividerColor: 'yellow',
      crosswalkStyle: 'continental',
      greenLightColor: 'emerald',
      signalMounting: 'horizontal',
      permissiveTurnOnRed: true,
      turnOnRedLabel: 'Right-on-red allowed after stop (banned on Island of Montreal)',
      pedestrianYieldRule: 'Drivers must yield until pedestrians clear crossovers',
      activeRuleSummary: 'Right-hand lanes · Metric km/h · Yellow center divider',
    },
    learningModules: [
      {
        id: 'ca-m1',
        title: 'Provincial Autonomy & The Montreal Island Exception',
        topic: 'System Architecture',
        summary: 'Why a Canadian driver checks provincial acts and city-wide entry rules.',
        keyTakeaways: [
          'Unlike the U.S., Canada measures all speed limits in km/h while keeping North American yellow centerlines.',
          'Crossing a bridge onto Montreal Island makes right-turn-on-red illegal even without per-intersection signs.',
        ],
      },
      {
        id: 'ca-m2',
        title: 'School Bus & Emergency Move-Over Laws',
        topic: 'Driver-Pedestrian Flow',
        summary: 'Strict stopping protections around vulnerable riders and roadside responders.',
        keyTakeaways: [
          'Opposing lanes must also stop for flashing red school bus arms unless separated by a physical median.',
          'Ontario Pedestrian Crossovers require waiting until the pedestrian completely steps onto the opposite curb.',
        ],
      },
    ],
    quizQuestions: [
      {
        id: 'ca-q1',
        prompt: 'Where in Canada is turning right on a red light banned across the entire city/island?',
        options: ['The Island of Montreal (Quebec)', 'Downtown Toronto', 'Vancouver Island', 'Calgary'],
        correctIndex: 0,
        explanation: 'Right-turn-on-red is allowed across Canada except on the Island of Montreal, where it is prohibited island-wide.',
      },
      {
        id: 'ca-q2',
        prompt: 'Which speed unit is used on official Canadian road signs?',
        options: ['Kilometers per hour (km/h)', 'Miles per hour (mph)', 'Both mph and km/h everywhere', 'Meters per second'],
        correctIndex: 0,
        explanation: 'Canada converted road signage to metric km/h in 1977 while retaining North American sign shapes and yellow centerlines.',
      },
      {
        id: 'ca-q3',
        prompt: 'Who enacts Highway Traffic Acts and driver licensing rules in Canada?',
        options: ['Individual Provinces and Territories', 'Transport Canada directly', 'Municipal mayors alone', 'U.S. FHWA'],
        correctIndex: 0,
        explanation: 'While Transport Canada governs vehicle manufacturing standards, provinces and territories legislate traffic laws and speed limits.',
      },
    ],
    officialSources: [
      {
        agency: 'Transport Canada',
        title: 'Road Safety & National Standards',
        url: 'https://tc.canada.ca/en/road-transportation/stay-safe-when-driving',
      },
      {
        agency: 'SAAQ (Québec)',
        title: 'Road Rules & Right Turn on Red Guide',
        url: 'https://saaq.gouv.qc.ca/en/road-safety/behaviours/turning-right-at-a-red-light',
      },
    ],
  },
  {
    id: 'au',
    code: 'AU',
    name: 'Australia',
    regionLabel: 'Oceania',
    drivingSide: 'left',
    speedUnit: 'km/h',
    primaryAuthority: 'NTC (Australian Road Rules)',
    overview:
      'Operates left-hand metric traffic built upon the National Transport Commission’s Australian Road Rules model law, adopted by each state and territory with distinctive regional features like Melbourne hook turns.',
    nationalVsRegional: {
      scopeType: 'Model Law + State Legislation',
      nationalSummary:
        'The National Transport Commission (NTC) maintains the Australian Road Rules (ARR) to harmonize left-hand driving, Give Way rules, and speed structures across states.',
      regionalVariations: [
        'Melbourne CBD (Victoria) enforces unique Hook Turns at signed tram intersections—drivers turn right from the leftmost lane.',
        'School zone limits (typically 40 km/h) differ in South Australia, where a 25 km/h limit applies whenever children are present.',
      ],
    },
    trafficRegulations: {
      summary: 'Left-hand lanes with strict Give Way rules at roundabouts, T-intersections, and crossings.',
      keyRules: [
        'At T-intersections without signs, traffic on the terminating road gives way to all vehicles on the continuing road.',
        'Drivers must keep left on multi-lane roads signed above 80 km/h unless overtaking.',
        'U-turns at traffic lights are banned unless a green "U-Turn Permitted" sign is displayed (varies slightly in Victoria where permitted unless signed otherwise).',
      ],
    },
    trafficLightSystem: {
      sequence: 'Green -> Yellow -> Red -> Green',
      mounting: 'Vertical roadside posts & overhead arms (no Red+Amber phase)',
      greenHue: 'standard',
      turnOnRedAllowed: false,
      turnOnRedRule: 'Left turn on red is prohibited unless explicitly signed "LEFT TURN ON RED PERMITTED AFTER STOPPING".',
      notes: 'Uses 3-aspect direct Red-to-Green transitions (unlike the UK’s Red+Amber step).',
    },
    speedRegulations: {
      urban: '50 km/h (40 km/h school zones)',
      rural: '100 km/h',
      highway: '110 km/h (130 km/h in Northern Territory)',
      notes: 'Strict zero/low-tolerance automated speed camera enforcement nationwide.',
    },
    roundaboutRules: {
      circulation: 'Clockwise',
      priority: 'Give way to all vehicles already on the roundabout before entering.',
      signaling: 'Signal left/right on entry for turns, and always signal left when exiting if practical.',
      specialNote: 'Approaching vehicles must choose the correct marked lane early on multi-lane roundabouts.',
    },
    pedestrianRules: {
      crossingType: 'Zebra crossings & Wombat (raised) crossings',
      priorityRule: 'Drivers must give way to any pedestrian on or entering a pedestrian crossing, and when turning across intersecting footpaths.',
      signalStyle: 'Red/Green walking person with tactile audio buttons at signalized poles.',
    },
    roadInfrastructure: {
      centerLineColor: 'white',
      laneMarkings: 'White centerlines and lane lines; yellow edge lines often designate no-stopping zones.',
      roadDesignNotes: 'Shared tramways in Melbourne use painted white Hook Turn boxes on the left corner.',
    },
    highwayRegulations: {
      networkName: 'National Highway & State Motorways (M-Routes)',
      maxLimit: '110 km/h (130 km/h on Stuart Hwy, NT)',
      keyRules: [
        'Slow to 40 km/h when passing stationary emergency vehicles with flashing lights in most states.',
        'Mandatory seatbelts and strict mobile phone detection cameras nationwide.',
      ],
    },
    roadSigns: [
      {
        id: 'au-stop',
        title: 'STOP',
        category: 'Regulatory',
        meaning: 'Full stop at the solid white line; give way to all cross traffic.',
        variant: 'stop-en',
      },
      {
        id: 'au-give-way',
        title: 'GIVE WAY',
        category: 'Priority',
        meaning: 'Slow and yield to conflicting vehicles on priority roads or roundabouts.',
        variant: 'yield-au',
      },
      {
        id: 'au-roundabout',
        title: 'Roundabout Ahead',
        category: 'Warning',
        meaning: 'Yellow diamond warning indicating a clockwise roundabout ahead.',
        variant: 'roundabout-yellow',
      },
      {
        id: 'au-hook',
        title: 'HOOK TURN (Melbourne)',
        category: 'Regulatory',
        meaning: 'Turn right from the left lane to keep center tram tracks clear.',
        variant: 'hook-turn',
      },
    ],
    simulationConfig: {
      drivingSide: 'left',
      centerDividerColor: 'white',
      crosswalkStyle: 'zebra',
      greenLightColor: 'emerald',
      signalMounting: 'vertical',
      permissiveTurnOnRed: false,
      turnOnRedLabel: 'Left-on-red banned unless explicitly posted',
      pedestrianYieldRule: 'Drivers give way to pedestrians on crossings and intersecting footpaths',
      activeRuleSummary: 'Left-hand lanes · Metric km/h · Direct Red-to-Green signals',
    },
    learningModules: [
      {
        id: 'au-m1',
        title: 'How the NTC Model Law Harmonizes States',
        topic: 'System Architecture',
        summary: 'Connecting national ARR guidelines with Victoria, NSW, and Queensland statutes.',
        keyTakeaways: [
          'All Australian states drive on the left, use km/h, and circulate clockwise in roundabouts.',
          'Localized innovations like Melbourne Hook Turns keep center-running trams moving smoothly.',
        ],
      },
      {
        id: 'au-m2',
        title: 'Executing a Melbourne CBD Hook Turn',
        topic: 'Intersection Mechanics',
        summary: 'Why turning right from the left lane prevents tramway gridlock.',
        keyTakeaways: [
          'Pull into the left-side Hook Turn box on green while indicating right.',
          'Wait until the cross-street light turns green before completing the right turn.',
        ],
      },
    ],
    quizQuestions: [
      {
        id: 'au-q1',
        prompt: 'Why do signed intersections in central Melbourne require a "Hook Turn" from the left lane?',
        options: [
          'To keep central tram tracks clear while waiting to turn right',
          'Because Australia drives on the right',
          'To allow faster U-turns on highways',
          'To replace traffic lights completely',
        ],
        correctIndex: 0,
        explanation: 'Hook turns move right-turning cars out of the center lane so Melbourne trams are never blocked waiting behind turning vehicles.',
      },
      {
        id: 'au-q2',
        prompt: 'Unlike the UK, how do standard Australian traffic lights transition from Red to Green?',
        options: ['Directly from Red to Green', 'Red + Amber before Green', 'Flashing Red then Green', 'Blue then Green'],
        correctIndex: 0,
        explanation: 'Australian signals switch directly from Red to Green without an intermediate Red + Amber preparation phase.',
      },
      {
        id: 'au-q3',
        prompt: 'What is the default urban built-up speed limit across most of Australia unless signed otherwise?',
        options: ['50 km/h', '30 mph', '60 km/h', '40 km/h'],
        correctIndex: 0,
        explanation: 'Australia applies a standard 50 km/h default urban speed limit and 40 km/h in active school zones.',
      },
    ],
    officialSources: [
      {
        agency: 'National Transport Commission (NTC)',
        title: 'Australian Road Rules',
        url: 'https://www.ntc.gov.au/laws-and-regulations/australian-road-rules',
      },
      {
        agency: 'Transport Victoria',
        title: 'Victorian Road Rules & Hook Turns',
        url: 'https://transport.vic.gov.au/road-rules-and-safety',
      },
    ],
  },
];

export function getCountryById(id: string): CountryTrafficProfile {
  return COUNTRIES.find((c) => c.id === id) ?? COUNTRIES[0];
}
