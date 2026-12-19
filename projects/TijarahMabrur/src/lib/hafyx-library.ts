// Browser-safe HAFYX / HIRARC domain library and pure calculation helpers.
// Strictly NO node:* or next/headers imports.

export const HAZARD_CATEGORIES = [
  'PHYSICAL',
  'CHEMICAL',
  'BIOLOGICAL',
  'ERGONOMIC',
  'PSYCHOSOCIAL',
] as const;

export type HazardCategoryValue = (typeof HAZARD_CATEGORIES)[number];

export const HAZARD_CATEGORY_LABELS: Record<HazardCategoryValue, string> = {
  PHYSICAL: 'Physical',
  CHEMICAL: 'Chemical',
  BIOLOGICAL: 'Biological',
  ERGONOMIC: 'Ergonomic',
  PSYCHOSOCIAL: 'Psychosocial',
};

export const POP_LEVELS = [
  'ELIMINATION',
  'SUBSTITUTION',
  'ENGINEERING',
  'ADMINISTRATIVE',
  'PPE',
] as const;

export type PopLevelValue = (typeof POP_LEVELS)[number];

export const POP_LEVEL_LABELS: Record<PopLevelValue, string> = {
  ELIMINATION: 'Elimination',
  SUBSTITUTION: 'Substitution',
  ENGINEERING: 'Engineering',
  ADMINISTRATIVE: 'Administrative',
  PPE: 'PPE',
};

export const CONTROL_STATUSES = [
  'PROPOSED',
  'EXISTING',
  'IN_PROGRESS',
  'COMPLETED',
  'NOT_APPLICABLE',
  'REJECTED',
] as const;

export type ControlStatusValue = (typeof CONTROL_STATUSES)[number];

export const CONTROL_STATUS_LABELS: Record<ControlStatusValue, string> = {
  PROPOSED: 'Proposed',
  EXISTING: 'Existing',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  NOT_APPLICABLE: 'Not Applicable',
  REJECTED: 'Rejected',
};

export const HAFYX_INDUSTRIES = [
  'Agriculture / Plantation',
  'Automotive Manufacturing',
  'Chemical Manufacturing',
  'Construction',
  'Electronics / Electrical Manufacturing',
  'Engineering / Fabrication',
  'Food & Beverage Manufacturing',
  'Healthcare / Hospital',
  'Hotel / Hospitality',
  'Logistics / Transportation',
  'Metal Fabrication & Engineering',
  'Mining / Quarrying',
  'Oil & Gas / Petrochemical',
  'Office / Professional Services',
  'Pharmaceutical Manufacturing',
  'Plastics & Rubber Manufacturing',
  'Printing / Packaging',
  'Retail / Shopping Complex',
  'Utilities / Power Generation',
  'Warehousing / Distribution',
  'Waste Management / Recycling',
  'Other',
] as const;

export const INDUSTRY_PROCESS_MAP: Record<string, string[]> = {
  'Agriculture / Plantation': [
    'Land Preparation',
    'Planting',
    'Fertiliser / Pesticide Application',
    'Harvesting',
    'Material Transport',
    'Machinery Maintenance',
  ],
  'Automotive Manufacturing': [
    'Material Receiving',
    'Press / Stamping',
    'Body Welding',
    'Painting',
    'Component Assembly',
    'Final Assembly',
    'Testing & Inspection',
    'Vehicle Dispatch',
  ],
  'Chemical Manufacturing': [
    'Raw Material Receiving & Storage',
    'Chemical Transfer & Decanting',
    'Batch Mixing / Blending',
    'Reaction / Processing',
    'Heating / Cooling',
    'Filtration / Separation',
    'Filling & Packaging',
    'Cleaning / CIP',
    'Laboratory Testing / QC',
    'Waste Chemical Handling',
    'Maintenance / Shutdown',
  ],
  Construction: [
    'Site Mobilisation',
    'Excavation',
    'Formwork',
    'Reinforcement',
    'Concrete Work',
    'Scaffolding / Work at Height',
    'Lifting Operations',
    'Electrical Installation',
    'Finishing Work',
    'Testing & Handover',
  ],
  'Electronics / Electrical Manufacturing': [
    'Material Receiving',
    'SMT / PCB Assembly',
    'Soldering',
    'Component Assembly',
    'Testing',
    'Cleaning',
    'Packing',
    'Maintenance',
  ],
  'Engineering / Fabrication': [
    'Material Receiving & Inspection',
    'Marking & Cutting',
    'Drilling & Punching',
    'Fit-up & Assembly',
    'Welding',
    'Grinding / Finishing',
    'Lifting & Handling',
    'Inspection / NDT',
    'Painting / Coating',
    'Packing & Delivery',
  ],
  'Food & Beverage Manufacturing': [
    'Raw Material Receiving',
    'Ingredient Preparation',
    'Mixing / Processing',
    'Cooking / Heating',
    'Cooling / Chilling',
    'Filling / Bottling',
    'Packaging',
    'Cold Storage',
    'Cleaning & Sanitation',
    'Quality Control',
  ],
  'Healthcare / Hospital': [
    'Patient Handling',
    'Clinical Procedures',
    'Sharps Handling',
    'Medication / Chemical Handling',
    'Cleaning & Disinfection',
    'Waste Handling',
    'Laundry',
    'Laboratory Work',
    'Maintenance',
  ],
  'Hotel / Hospitality': [
    'Housekeeping',
    'Kitchen / Food Preparation',
    'Laundry',
    'Pool Maintenance',
    'Engineering / Maintenance',
    'Waste Handling',
    'Event Setup',
  ],
  'Logistics / Transportation': [
    'Receiving',
    'Loading / Unloading',
    'Vehicle Movement',
    'Forklift Operations',
    'Storage',
    'Picking',
    'Packing',
    'Dispatch',
  ],
  'Metal Fabrication & Engineering': [
    'Material Receiving & Inspection',
    'Marking & Cutting',
    'Drilling & Punching',
    'Rolling / Forming',
    'Fit-up & Assembly',
    'Welding',
    'Grinding / Finishing',
    'Lifting & Handling',
    'NDT / Inspection',
    'Painting / Coating',
    'Packing & Delivery',
  ],
  'Mining / Quarrying': [
    'Drilling',
    'Blasting Support',
    'Excavation',
    'Crushing',
    'Screening',
    'Haulage',
    'Stockpiling',
    'Maintenance',
  ],
  'Oil & Gas / Petrochemical': [
    'Hydrocarbon Receiving / Transfer',
    'Process Operation',
    'Tank / Vessel Operations',
    'Sampling',
    'Chemical Injection',
    'Hot Work',
    'Confined Space Entry',
    'Line Breaking',
    'Pressure Testing',
    'Lifting Operations',
    'Maintenance / Turnaround',
  ],
  'Office / Professional Services': [
    'Computer / Desk Work',
    'Meetings',
    'Document Handling',
    'Printing / Photocopying',
    'Storage / Filing',
    'Housekeeping',
    'Visitor Management',
    'Emergency Evacuation',
  ],
  'Pharmaceutical Manufacturing': [
    'Raw Material Receiving',
    'Weighing / Dispensing',
    'Mixing / Granulation',
    'Compression / Filling',
    'Sterilisation',
    'Cleanroom Operations',
    'Packaging',
    'Laboratory Testing',
    'Cleaning / Sanitation',
  ],
  'Plastics & Rubber Manufacturing': [
    'Raw Material Handling',
    'Compounding / Mixing',
    'Extrusion',
    'Injection Moulding',
    'Blow Moulding',
    'Trimming / Finishing',
    'Printing / Coating',
    'Packing',
    'Maintenance',
  ],
  'Printing / Packaging': [
    'Material Receiving',
    'Printing',
    'Laminating',
    'Cutting',
    'Die Cutting',
    'Adhesive / Ink Handling',
    'Packing',
    'Maintenance',
  ],
  'Retail / Shopping Complex': [
    'Receiving Goods',
    'Storage',
    'Shelf Replenishment',
    'Customer Area Operations',
    'Cleaning',
    'Maintenance',
    'Waste Handling',
    'Emergency Response',
  ],
  'Utilities / Power Generation': [
    'Fuel / Energy Receiving',
    'Boiler / Turbine Operation',
    'Water Treatment',
    'Electrical Switching',
    'Plant Inspection',
    'Maintenance',
    'Chemical Treatment',
    'Confined Space Entry',
    'Lifting Operations',
  ],
  'Warehousing / Distribution': [
    'Receiving',
    'Unloading',
    'Put-away / Racking',
    'Picking',
    'Packing',
    'Forklift Operations',
    'Battery Charging',
    'Loading',
    'Vehicle Movement',
    'Inventory Counting',
  ],
  'Waste Management / Recycling': [
    'Waste Receiving',
    'Segregation',
    'Sorting',
    'Compaction',
    'Shredding',
    'Loading / Unloading',
    'Chemical / Hazardous Waste Handling',
    'Vehicle Movement',
    'Maintenance',
  ],
  Other: [
    'Material Receiving',
    'Routine Operations',
    'Manual Handling',
    'Cleaning / Housekeeping',
    'Inspection / Testing',
    'Storage',
    'Waste Handling',
    'Maintenance',
  ],
};

export const PROCESS_EQUIPMENT_MAP: Record<string, string[]> = {
  'Material Receiving & Inspection': [
    'Forklift',
    'Pallet jack',
    'Overhead crane',
    'Weighing equipment',
    'Measuring instruments',
  ],
  'Marking & Cutting': [
    'Band saw',
    'Plasma cutter',
    'Oxy-fuel cutting set',
    'Cutting machine',
    'Hand tools',
  ],
  'Drilling & Punching': ['Drill press', 'Magnetic drill', 'Punching machine', 'Bench vice'],
  'Rolling / Forming': ['Plate rolling machine', 'Press brake', 'Hydraulic press', 'Overhead crane'],
  'Fit-up & Assembly': ['Chain block', 'Come-along', 'Clamps', 'Hand tools', 'Overhead crane'],
  Welding: ['Welding machine', 'Welding cables', 'Gas cylinders', 'Fume extraction', 'Welding positioner'],
  'Grinding / Finishing': ['Angle grinder', 'Bench grinder', 'Portable extraction', 'Air compressor'],
  'Grinding welded joint': ['Angle grinder', 'Bench grinder', 'Portable extraction'],
  'Lifting & Handling': [
    'Overhead crane',
    'Mobile crane',
    'Forklift',
    'Chain block',
    'Slings / shackles / lifting accessories',
  ],
  'NDT / Inspection': [
    'Ultrasonic flaw detector',
    'Magnetic particle equipment',
    'Dye penetrant kit',
    'Measuring instruments',
  ],
  'Painting / Coating': [
    'Spray gun',
    'Air compressor',
    'Ventilation / extraction equipment',
    'Mixing equipment',
  ],
  'Raw Material Receiving & Storage': [
    'Forklift',
    'Pallet jack',
    'Drum trolley',
    'Chemical transfer pump',
  ],
  'Chemical Transfer & Decanting': [
    'Transfer pump',
    'Hoses / couplings',
    'IBC / drum handling equipment',
    'Local exhaust ventilation',
  ],
  'Batch Mixing / Blending': [
    'Mixing vessel',
    'Agitator',
    'Dosing pump',
    'Local exhaust ventilation',
  ],
  'Reaction / Processing': [
    'Reactor vessel',
    'Process pump',
    'Pressure / temperature instruments',
    'Relief system',
  ],
  'Heating / Cooling': ['Heat exchanger', 'Boiler / heater', 'Chiller', 'Process piping'],
  'Filtration / Separation': [
    'Filter press',
    'Centrifuge',
    'Process pump',
    'Closed transfer piping',
  ],
  'Filling & Packaging': ['Filling machine', 'Conveyor', 'Capping machine', 'Forklift'],
  'Cleaning / CIP': ['CIP skid', 'Pump', 'Pressure washer', 'Chemical dosing system'],
  'Laboratory Testing / QC': ['Fume hood', 'Analytical instruments', 'Laboratory glassware'],
  'Waste Chemical Handling': ['Waste drums / IBC', 'Transfer pump', 'Drum trolley', 'Spill kit'],
  'Maintenance / Shutdown': [
    'Hand tools',
    'Power tools',
    'Portable lifting equipment',
    'Scaffolding',
    'LOTO devices',
  ],
  'Forklift Operations': ['Forklift'],
  'Loading / Unloading': ['Forklift', 'Dock leveller', 'Lorry / truck'],
  Excavation: ['Excavator', 'Backhoe', 'Dump truck', 'Compactor'],
  'Lifting Operations': ['Mobile crane', 'Tower crane', 'Chain block', 'Slings / shackles'],
  'Scaffolding / Work at Height': [
    'Scaffolding',
    'Mobile elevated work platform',
    'Ladder',
    'Fall-arrest equipment',
  ],
  'Cooking / Heating': ['Oven', 'Boiler / steam equipment', 'Cooking range', 'Hot-water system'],
  'Cold Storage': ['Cold room', 'Refrigeration system', 'Pallet jack', 'Forklift'],
  'Injection Moulding': [
    'Injection moulding machine',
    'Granulator',
    'Material dryer',
    'Robot / take-out unit',
  ],
  Extrusion: ['Extruder', 'Cooling system', 'Puller / cutter', 'Material feeder'],
  'Vehicle Movement': ['Lorry / truck', 'Forklift', 'Prime mover', 'Reversing camera / warning system'],
  'Electrical Switching': ['Switchgear', 'Circuit breaker', 'Test instrument', 'LOTO devices'],
};

export const PROCESS_ACTIVITIES_MAP: Record<string, string[]> = {
  'Material Receiving & Inspection': [
    'Unload material',
    'Move material to receiving area',
    'Inspect condition / quantity',
    'Store material',
  ],
  'Marking & Cutting': [
    'Prepare workpiece',
    'Mark cutting line',
    'Set up cutting equipment',
    'Cut material',
    'Remove offcuts / housekeeping',
  ],
  'Drilling & Punching': [
    'Secure workpiece',
    'Set machine / tool',
    'Drill or punch material',
    'Deburr / inspect',
  ],
  'Rolling / Forming': ['Load plate', 'Set rolling machine', 'Roll / form material', 'Unload / inspect'],
  'Fit-up & Assembly': [
    'Position components',
    'Align components',
    'Clamp / tack components',
    'Inspect fit-up',
  ],
  Welding: ['Prepare welding area', 'Set welding equipment', 'Weld joint', 'Clean / inspect weld'],
  'Grinding / Finishing': [
    'Inspect grinder / disc',
    'Secure workpiece',
    'Grind welded joint / surface',
    'Inspect finish',
    'Housekeeping',
  ],
  'Lifting & Handling': [
    'Plan lift',
    'Inspect lifting accessories',
    'Rig load',
    'Lift / move load',
    'Land / release load',
  ],
  'NDT / Inspection': [
    'Prepare inspection area',
    'Set up inspection equipment',
    'Conduct inspection',
    'Record results',
  ],
  'Painting / Coating': [
    'Prepare surface',
    'Mix coating',
    'Apply coating',
    'Dry / cure',
    'Clean equipment',
  ],
  'Chemical Transfer & Decanting': [
    'Inspect container / connection',
    'Connect hose / pump',
    'Transfer chemical',
    'Disconnect / drain',
    'Store / clean equipment',
  ],
  'Batch Mixing / Blending': [
    'Prepare ingredients',
    'Charge materials',
    'Operate mixer / agitator',
    'Monitor process',
    'Discharge product',
    'Clean equipment',
  ],
  'Reaction / Processing': [
    'Charge reactor',
    'Start / monitor process',
    'Sample process',
    'Transfer / discharge product',
    'Shutdown / clean',
  ],
  'Filling & Packaging': [
    'Prepare filling line',
    'Fill product',
    'Close / label container',
    'Pack / palletise',
    'Transfer finished goods',
  ],
  'Cleaning / CIP': [
    'Prepare cleaning chemical',
    'Connect CIP / cleaning equipment',
    'Run cleaning cycle',
    'Rinse / verify',
    'Store equipment',
  ],
  'Forklift Operations': [
    'Pre-use forklift inspection',
    'Start / manoeuvre forklift',
    'Pick up load',
    'Travel with load',
    'Place load',
    'Park forklift',
  ],
  Excavation: [
    'Set up excavation zone',
    'Excavate soil',
    'Load spoil',
    'Inspect excavation',
    'Provide access / egress',
  ],
  'Lifting Operations': [
    'Prepare lifting plan',
    'Inspect crane / lifting gear',
    'Rig load',
    'Lift / slew / travel',
    'Land load',
    'De-rig',
  ],
  'Scaffolding / Work at Height': [
    'Inspect access equipment',
    'Set up work area',
    'Access work position',
    'Perform work at height',
    'Descend / close work',
  ],
  'Office / Professional Services': [
    'Computer work',
    'Document handling',
    'Meeting / communication',
    'Storage / filing',
  ],
};

export function getProcessesForIndustry(industry: string): string[] {
  const trimmed = industry.trim();
  if (!trimmed) return [];
  return INDUSTRY_PROCESS_MAP[trimmed] ?? INDUSTRY_PROCESS_MAP.Other;
}

export function getEquipmentSuggestions(processName: string): string[] {
  const p = processName.trim();
  if (!p) return [];
  const exact = PROCESS_EQUIPMENT_MAP[p];
  if (exact && exact.length > 0) return [...exact];

  const lower = p.toLowerCase();
  if (/grind/.test(lower)) return ['Angle grinder', 'Bench grinder', 'Portable extraction'];
  if (/weld/.test(lower)) return ['Welding machine', 'Gas cylinders', 'Fume extraction'];
  if (/lift|handling/.test(lower))
    return ['Forklift', 'Overhead crane', 'Chain block', 'Slings / shackles'];
  if (/chemical|transfer|decant/.test(lower))
    return ['Transfer pump', 'Hoses / couplings', 'Drum trolley', 'Local exhaust ventilation'];
  if (/receiv|warehouse|storage/.test(lower))
    return ['Forklift', 'Pallet jack', 'Racking / storage system'];
  return [];
}

export function getActivitySuggestions(processName: string): string[] {
  const p = processName.trim();
  if (!p) return [];
  const exact = PROCESS_ACTIVITIES_MAP[p];
  if (exact && exact.length > 0) return [...exact];
  return [
    `Prepare for ${p}`,
    `Perform ${p}`,
    `Inspect / verify ${p}`,
    `Housekeeping after ${p}`,
  ];
}

export interface Table1Factor {
  key: string;
  l: 1 | 2 | 3 | 4 | 5;
  factor: 'A' | 'B' | 'C' | 'D';
  sub: string;
  title: string;
  description: string;
}

// 39 DOSH Table 1 Likelihood Factors (DOSH Malaysia HIRARC Guidelines)
export const DOSH_TABLE1_FACTORS: readonly Table1Factor[] = [
  // Likelihood 5 — Most Likely (6 factors)
  {
    key: '5-A-i',
    l: 5,
    factor: 'A',
    sub: 'i',
    title: 'Accident Occurrence',
    description: 'An occurrence like this has been reported for similar activities and industries.',
  },
  {
    key: '5-B-i',
    l: 5,
    factor: 'B',
    sub: 'i',
    title: 'Exposure to Hazard',
    description: 'Direct exposure to the hazard.',
  },
  {
    key: '5-B-ii',
    l: 5,
    factor: 'B',
    sub: 'ii',
    title: 'Exposure to Hazard',
    description: 'Continuous exposure to a specific hazard.',
  },
  {
    key: '5-B-iii',
    l: 5,
    factor: 'B',
    sub: 'iii',
    title: 'Exposure to Hazard',
    description: 'The frequency of exposure is almost certain.',
  },
  {
    key: '5-B-iv',
    l: 5,
    factor: 'B',
    sub: 'iv',
    title: 'Exposure to Hazard',
    description: 'There are no existing control measures.',
  },
  {
    key: '5-C-i',
    l: 5,
    factor: 'C',
    sub: 'i',
    title: 'Worker Condition',
    description: 'The worker has no knowledge of the work activity.',
  },

  // Likelihood 4 — Likely (7 factors)
  {
    key: '4-A-i',
    l: 4,
    factor: 'A',
    sub: 'i',
    title: 'Accident Occurrence',
    description: 'An occurrence like this is known to have happened in other similar activities.',
  },
  {
    key: '4-B-i',
    l: 4,
    factor: 'B',
    sub: 'i',
    title: 'Exposure to Hazard',
    description: 'Indirect exposure, but very close to the hazard.',
  },
  {
    key: '4-B-ii',
    l: 4,
    factor: 'B',
    sub: 'ii',
    title: 'Exposure to Hazard',
    description: 'Long-duration exposure to a specific hazard.',
  },
  {
    key: '4-B-iii',
    l: 4,
    factor: 'B',
    sub: 'iii',
    title: 'Exposure to Hazard',
    description: 'Routine work with frequent exposure.',
  },
  {
    key: '4-B-iv',
    l: 4,
    factor: 'B',
    sub: 'iv',
    title: 'Exposure to Hazard',
    description: 'Existing control measures are inadequate.',
  },
  {
    key: '4-C-i',
    l: 4,
    factor: 'C',
    sub: 'i',
    title: 'Worker Condition',
    description: 'The worker has no knowledge and awareness related to the hazard.',
  },
  {
    key: '4-C-ii',
    l: 4,
    factor: 'C',
    sub: 'ii',
    title: 'Worker Condition',
    description: 'The worker has no experience related to the activity.',
  },

  // Likelihood 3 — Conceivable (8 factors)
  {
    key: '3-A-i',
    l: 3,
    factor: 'A',
    sub: 'i',
    title: 'Accident Occurrence',
    description: 'An occurrence like this can be expected in an activity.',
  },
  {
    key: '3-B-i',
    l: 3,
    factor: 'B',
    sub: 'i',
    title: 'Exposure to Hazard',
    description: 'Indirect exposure, but not too close to the hazard.',
  },
  {
    key: '3-B-ii',
    l: 3,
    factor: 'B',
    sub: 'ii',
    title: 'Exposure to Hazard',
    description: 'Non-continuous exposure to a specific hazard.',
  },
  {
    key: '3-B-iii',
    l: 3,
    factor: 'B',
    sub: 'iii',
    title: 'Exposure to Hazard',
    description: 'Routine work with low exposure frequency.',
  },
  {
    key: '3-B-iv',
    l: 3,
    factor: 'B',
    sub: 'iv',
    title: 'Exposure to Hazard',
    description: 'Only minimal existing control measures are available.',
  },
  {
    key: '3-C-i',
    l: 3,
    factor: 'C',
    sub: 'i',
    title: 'Worker Condition',
    description: 'The worker has knowledge and awareness of the hazard.',
  },
  {
    key: '3-C-ii',
    l: 3,
    factor: 'C',
    sub: 'ii',
    title: 'Worker Condition',
    description: 'The worker has limited experience with the work activity.',
  },
  {
    key: '3-D-i',
    l: 3,
    factor: 'D',
    sub: 'i',
    title: 'Work Environment',
    description:
      'The work environment is unsafe, for example unsatisfactory housekeeping or adverse weather.',
  },

  // Likelihood 2 — Remote (8 factors)
  {
    key: '2-A-i',
    l: 2,
    factor: 'A',
    sub: 'i',
    title: 'Accident Occurrence',
    description: 'The occurrence is not known to have happened in any activity.',
  },
  {
    key: '2-B-i',
    l: 2,
    factor: 'B',
    sub: 'i',
    title: 'Exposure to Hazard',
    description: 'The worker is at a safe distance from the hazard.',
  },
  {
    key: '2-B-ii',
    l: 2,
    factor: 'B',
    sub: 'ii',
    title: 'Exposure to Hazard',
    description: 'Exposure to the specific hazard is low.',
  },
  {
    key: '2-B-iii',
    l: 2,
    factor: 'B',
    sub: 'iii',
    title: 'Exposure to Hazard',
    description: 'The work is non-routine with intermittent exposure.',
  },
  {
    key: '2-B-iv',
    l: 2,
    factor: 'B',
    sub: 'iv',
    title: 'Exposure to Hazard',
    description: 'Required existing control measures are available.',
  },
  {
    key: '2-C-i',
    l: 2,
    factor: 'C',
    sub: 'i',
    title: 'Worker Condition',
    description: 'Induction and on-the-job training related to the hazard have been provided.',
  },
  {
    key: '2-C-ii',
    l: 2,
    factor: 'C',
    sub: 'ii',
    title: 'Worker Condition',
    description: 'The worker has good experience related to the activity.',
  },
  {
    key: '2-D-i',
    l: 2,
    factor: 'D',
    sub: 'i',
    title: 'Work Environment',
    description: 'The work environment is safe, for example excellent housekeeping or good weather.',
  },

  // Likelihood 1 — Inconceivable (10 factors)
  {
    key: '1-A-i',
    l: 1,
    factor: 'A',
    sub: 'i',
    title: 'Accident Occurrence',
    description: 'An occurrence like this is unlikely to happen in any activity.',
  },
  {
    key: '1-B-i',
    l: 1,
    factor: 'B',
    sub: 'i',
    title: 'Exposure to Hazard',
    description: 'The worker is far from the hazard.',
  },
  {
    key: '1-B-ii',
    l: 1,
    factor: 'B',
    sub: 'ii',
    title: 'Exposure to Hazard',
    description: 'Exposure to the hazard is unlikely.',
  },
  {
    key: '1-B-iii',
    l: 1,
    factor: 'B',
    sub: 'iii',
    title: 'Exposure to Hazard',
    description: 'The work scope does not involve exposure to the hazard.',
  },
  {
    key: '1-B-iv',
    l: 1,
    factor: 'B',
    sub: 'iv',
    title: 'Exposure to Hazard',
    description: 'Existing control measures are adequate and well maintained.',
  },
  {
    key: '1-C-i',
    l: 1,
    factor: 'C',
    sub: 'i',
    title: 'Worker Condition',
    description:
      'Induction, on-the-job training, refresher training and assessment related to the hazard are provided to workers.',
  },
  {
    key: '1-C-ii',
    l: 1,
    factor: 'C',
    sub: 'ii',
    title: 'Worker Condition',
    description: 'The worker has knowledge of the hazard and the work activity.',
  },
  {
    key: '1-C-iii',
    l: 1,
    factor: 'C',
    sub: 'iii',
    title: 'Worker Condition',
    description: 'The worker is competent in the work activity.',
  },
  {
    key: '1-D-i',
    l: 1,
    factor: 'D',
    sub: 'i',
    title: 'Work Environment',
    description: 'A safe work environment is part of the organisation management system.',
  },
  {
    key: '1-D-ii',
    l: 1,
    factor: 'D',
    sub: 'ii',
    title: 'Work Environment',
    description: 'The workplace, work system or process is safely designed.',
  },
];

export function findTable1Factor(key: string): Table1Factor | null {
  return DOSH_TABLE1_FACTORS.find((o) => o.key === key) ?? null;
}

export function formatTable1OptionLabel(factor: Table1Factor): string {
  return `L${factor.l} · Factor ${factor.factor}(${factor.sub}) — ${factor.title} — ${factor.description}`;
}

export function computeLikelihoodFromFactors(keys: string[]): {
  likelihood: number | null;
  mixedLevels: boolean;
  factors: Table1Factor[];
} {
  const uniqueKeys = Array.from(new Set(keys.filter(Boolean)));
  const factors = uniqueKeys
    .map((k) => findTable1Factor(k))
    .filter((f): f is Table1Factor => f !== null);

  if (factors.length === 0) {
    return { likelihood: null, mixedLevels: false, factors: [] };
  }

  const levels = Array.from(new Set(factors.map((f) => f.l)));
  // Conservative DOSH rating: highest Likelihood among selected Table 1 factors
  const likelihood = Math.max(...levels);
  return {
    likelihood,
    mixedLevels: levels.length > 1,
    factors,
  };
}

export const LIKELIHOOD_SCALE = [
  { score: 1, label: 'Inconceivable', description: 'Event is considered unlikely to happen.' },
  { score: 2, label: 'Remote', description: 'Not known to have happened in any activity.' },
  { score: 3, label: 'Conceivable', description: 'Can be anticipated in an activity.' },
  { score: 4, label: 'Likely', description: 'Known to have happened in similar activities.' },
  { score: 5, label: 'Most Likely', description: 'Reported in similar activities/industries.' },
] as const;

export const SEVERITY_SCALE = [
  { score: 1, label: 'Negligible', description: 'Negligible injury.' },
  { score: 2, label: 'Minor', description: 'First-aid level injury or temporary discomfort.' },
  {
    score: 3,
    label: 'Moderate',
    description: 'Medical treatment or temporary disability.',
  },
  {
    score: 4,
    label: 'Major',
    description: 'Serious bodily injury or life-threatening occupational disease.',
  },
  {
    score: 5,
    label: 'Catastrophic',
    description: 'Fatality or multiple serious/catastrophic outcomes.',
  },
] as const;

export function getLikelihoodLabel(score: number | null | undefined): string {
  const found = LIKELIHOOD_SCALE.find((item) => item.score === Number(score));
  return found ? found.label : 'Not selected';
}

export function getSeverityInfo(score: number | null | undefined) {
  return SEVERITY_SCALE.find((item) => item.score === Number(score)) ?? null;
}

export type RiskBand = 'LOW' | 'MEDIUM' | 'HIGH' | 'PENDING';

export function computeRmn(
  likelihood: number | null | undefined,
  severity: number | null | undefined
): number | null {
  if (!likelihood || !severity) return null;
  const l = Math.trunc(likelihood);
  const s = Math.trunc(severity);
  if (l < 1 || l > 5 || s < 1 || s > 5) return null;
  return l * s;
}

export function getRiskBand(rmn: number | null | undefined): RiskBand {
  if (!rmn || rmn <= 0) return 'PENDING';
  if (rmn >= 15) return 'HIGH';
  if (rmn >= 5) return 'MEDIUM';
  return 'LOW';
}

export function getRiskBandStyle(band: RiskBand): {
  label: string;
  bg: string;
  color: string;
  border: string;
} {
  switch (band) {
    case 'HIGH':
      return { label: 'HIGH (15–25)', bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' };
    case 'MEDIUM':
      return { label: 'MEDIUM (5–12)', bg: '#fef9c3', color: '#854d0e', border: '#fde047' };
    case 'LOW':
      return { label: 'LOW (1–4)', bg: '#dcfce7', color: '#166534', border: '#86efac' };
    default:
      return { label: 'PENDING', bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' };
  }
}

export interface MatrixCell {
  likelihood: number;
  severity: number;
  rmn: number;
  band: Exclude<RiskBand, 'PENDING'>;
}

export function buildRiskMatrix(): MatrixCell[][] {
  const rows: MatrixCell[][] = [];
  for (let l = 5; l >= 1; l -= 1) {
    const row: MatrixCell[] = [];
    for (let s = 1; s <= 5; s += 1) {
      const rmn = l * s;
      const band = getRiskBand(rmn) as Exclude<RiskBand, 'PENDING'>;
      row.push({ likelihood: l, severity: s, rmn, band });
    }
    rows.push(row);
  }
  return rows;
}

export interface HecSuggestion {
  hazard: string;
  event: string;
  consequence: string;
}

const BASE_HEC_LIBRARY: Record<HazardCategoryValue, HecSuggestion[]> = {
  PHYSICAL: [
    {
      hazard: 'Moving / rotating machine parts',
      event: 'Worker contacts, is caught by or entangled with moving parts',
      consequence: 'Laceration, crush injury or amputation',
    },
    {
      hazard: 'Flying particles / sparks',
      event: 'Particles or sparks strike worker',
      consequence: 'Eye / face injury or burn',
    },
    {
      hazard: 'Electrical energy',
      event: 'Worker contacts energised parts or faulty electrical equipment',
      consequence: 'Electric shock, burn or fatal injury',
    },
    {
      hazard: 'Excessive noise',
      event: 'Worker is exposed to excessive noise during the activity',
      consequence: 'Hearing damage / noise-induced hearing loss',
    },
    {
      hazard: 'Hot surfaces / molten or hot material',
      event: 'Worker contacts hot surface or hot material',
      consequence: 'Thermal burn',
    },
    {
      hazard: 'Stored / pressurised energy',
      event: 'Unexpected release of stored pressure or energy',
      consequence: 'Impact injury, burn or serious trauma',
    },
  ],
  CHEMICAL: [
    {
      hazard: 'Flammable substance / vapour',
      event: 'Fire / ignition occurs when the substance or vapour contacts an ignition source',
      consequence: 'Burn injury, fatality and / or property damage',
    },
    {
      hazard: 'Explosive atmosphere / substance',
      event: 'Explosion occurs when the explosive mixture or substance is initiated',
      consequence: 'Blast injury, burn injury, fatality and / or major property damage',
    },
    {
      hazard: 'Reactive / incompatible chemicals',
      event: 'Violent reaction occurs when incompatible substances come into contact',
      consequence: 'Burn injury, impact injury, fatality and / or property damage',
    },
    {
      hazard: 'Unstable / runaway reaction potential',
      event: 'Runaway reaction / overpressure occurs beyond intended process control',
      consequence: 'Burn injury, blast injury, fatality and / or major property damage',
    },
    {
      hazard: 'Pressurised chemical release',
      event: 'Sudden pressure release / jet release occurs from equipment or containment',
      consequence: 'Impact injury, burn injury, fatality and / or property damage',
    },
  ],
  BIOLOGICAL: [
    {
      hazard: 'Biological agent / contaminated material',
      event: 'Worker comes into contact with potentially infectious biological material',
      consequence: 'Infection or occupational illness',
    },
    {
      hazard: 'Contaminated sharp / waste',
      event: 'Worker is cut or punctured by contaminated sharp material',
      consequence: 'Blood-borne infection or wound',
    },
    {
      hazard: 'Pest / animal exposure',
      event: 'Worker is bitten, stung or exposed to pest-contaminated material',
      consequence: 'Allergic reaction, infection or injury',
    },
    {
      hazard: 'Mould / biological contamination',
      event: 'Worker encounters visible biological contamination in the work area',
      consequence: 'Respiratory or allergic response requiring further health assessment',
    },
  ],
  ERGONOMIC: [
    {
      hazard: 'Awkward working posture',
      event: 'Worker maintains awkward posture during the task',
      consequence: 'Musculoskeletal strain or injury',
    },
    {
      hazard: 'Manual handling of load',
      event: 'Worker lifts, carries, pushes or pulls a load manually',
      consequence: 'Back, shoulder or other musculoskeletal injury',
    },
    {
      hazard: 'Repetitive movement',
      event: 'Worker repeatedly performs the same movement',
      consequence: 'Upper-limb musculoskeletal disorder',
    },
    {
      hazard: 'Hand-arm vibration',
      event: 'Worker uses vibrating hand-held equipment',
      consequence: 'Hand-arm discomfort / vibration-related disorder',
    },
    {
      hazard: 'Prolonged standing / static posture',
      event: 'Worker remains in a static position for an extended period',
      consequence: 'Fatigue or musculoskeletal discomfort',
    },
  ],
  PSYCHOSOCIAL: [
    {
      hazard: 'High workload / time pressure',
      event: 'Worker performs the task under excessive workload or time pressure',
      consequence: 'Fatigue, stress or reduced attention leading to error',
    },
    {
      hazard: 'Poor communication / coordination',
      event: 'Critical work information is not effectively communicated between workers',
      consequence: 'Misunderstanding, unsafe action or work conflict',
    },
    {
      hazard: 'Extended working hours / inadequate rest',
      event: 'Worker performs safety-critical work while fatigued',
      consequence: 'Reduced alertness, error or accident',
    },
    {
      hazard: 'Role ambiguity / unclear instruction',
      event: 'Worker does not clearly understand responsibility or task expectation',
      consequence: 'Incorrect action, delay or psychosocial stress',
    },
    {
      hazard: 'Workplace conflict / aggressive behaviour',
      event: 'Worker is exposed to conflict, harassment or aggressive behaviour',
      consequence: 'Stress, reduced wellbeing or unsafe response',
    },
  ],
};

export const CHEMICAL_SCOPE_REMINDER =
  'General HIRARC Chemical is limited to physical / physicochemical hazards (fire, ignition, explosion, violent reaction, pressure release). Chemical-health exposure should be flagged separately for CHRA consideration under USECHH Regulations 2000.';

export function getHecSuggestions(
  category: HazardCategoryValue,
  activityName: string,
  equipment: string[] = [],
  processName = ''
): HecSuggestion[] {
  const activityText = `${activityName} ${equipment.join(' ')} ${processName}`.toLowerCase();
  const base = BASE_HEC_LIBRARY[category] ?? [];
  const prioritised: HecSuggestion[] = [];

  if (category === 'PHYSICAL' && /grind/.test(activityText)) {
    prioritised.push(
      {
        hazard: 'Flying metal particles / sparks',
        event: 'Particles or sparks strike worker’s eyes or face',
        consequence: 'Eye / face injury or burn',
      },
      {
        hazard: 'Rotating grinding disc',
        event: 'Worker contacts or is struck by rotating / failed disc',
        consequence: 'Laceration, serious impact injury or amputation',
      },
      {
        hazard: 'Excessive noise',
        event: 'Worker is exposed to noise generated by grinding',
        consequence: 'Hearing damage / noise-induced hearing loss',
      }
    );
  }
  if (category === 'PHYSICAL' && /weld/.test(activityText)) {
    prioritised.push(
      {
        hazard: 'Arc radiation / intense light',
        event: 'Worker’s eyes or skin are exposed to welding arc radiation',
        consequence: 'Arc eye / skin burn',
      },
      {
        hazard: 'Hot metal / welding sparks',
        event: 'Hot metal or sparks contact worker or combustible material',
        consequence: 'Burn injury or fire',
      }
    );
  }
  if (category === 'ERGONOMIC' && /grind|drill|polish/.test(activityText)) {
    prioritised.push(
      {
        hazard: 'Hand-arm vibration',
        event: 'Worker is exposed to vibration from powered hand tool',
        consequence: 'Hand-arm discomfort / vibration-related disorder',
      },
      {
        hazard: 'Awkward posture',
        event: 'Worker maintains awkward wrist, arm or trunk posture during tool use',
        consequence: 'Musculoskeletal strain',
      }
    );
  }
  if (category === 'CHEMICAL' && /weld|grind|paint|solvent|fuel|chemical/.test(activityText)) {
    prioritised.push({
      hazard: 'Flammable material / vapour',
      event: 'Fire / ignition occurs during the activity',
      consequence: 'Burn injury, fatality and / or property damage',
    });
  }
  if (category === 'PSYCHOSOCIAL' && /lifting|crane|confined|shutdown|maintenance/.test(activityText)) {
    prioritised.push({
      hazard: 'Coordination / communication failure',
      event: 'Workers misunderstand signals, sequence or responsibilities',
      consequence: 'Unsafe action, collision or other work error',
    });
  }

  const combined = [...prioritised, ...base];
  const seen = new Set<string>();
  return combined.filter((item) => {
    if (seen.has(item.hazard)) return false;
    seen.add(item.hazard);
    return true;
  });
}

export function getExistingControlSuggestions(
  hazardText = '',
  equipment: string[] = []
): string[] {
  const suggestions = [
    'Safe work procedure / work instruction',
    'Pre-use inspection',
    'Competent / trained worker',
    'Housekeeping / work-area control',
  ];
  const txt = `${hazardText} ${equipment.join(' ')}`.toLowerCase();
  if (/grind/.test(txt)) {
    suggestions.unshift(
      'Correct grinder guard fitted',
      'Suitable grinding disc inspected before use',
      'Workpiece securely clamped',
      'Safety glasses',
      'Face shield'
    );
  }
  if (/forklift/.test(txt)) {
    suggestions.unshift(
      'Pedestrian / forklift segregation',
      'Forklift daily inspection',
      'Seat belt',
      'Reversing warning / horn'
    );
  }
  if (/crane|lifting|chain block/.test(txt)) {
    suggestions.unshift(
      'Certified lifting accessories',
      'Pre-lift inspection',
      'Designated signaler / banksman',
      'Exclusion zone'
    );
  }
  if (/chemical|solvent|fume|vapour/.test(txt)) {
    suggestions.unshift(
      'SDS available',
      'Chemical labelling',
      'Local exhaust ventilation',
      'Closed container / transfer system',
      'Suitable chemical PPE'
    );
  }
  return Array.from(new Set(suggestions));
}

const BASE_POP_IDEAS: Record<PopLevelValue, string[]> = {
  ELIMINATION: [
    'Eliminate the hazardous task where reasonably practicable',
    'Redesign the work so exposure to the hazard is no longer required',
  ],
  SUBSTITUTION: [
    'Use a safer process or method',
    'Replace the hazardous material, tool or equipment with a lower-risk alternative',
  ],
  ENGINEERING: [
    'Provide guarding, enclosure or physical separation',
    'Provide local exhaust ventilation / extraction',
    'Use mechanical handling, interlock, isolation or automatic shut-off',
  ],
  ADMINISTRATIVE: [
    'Implement a safe work procedure / work instruction',
    'Provide task-specific competency and training',
    'Implement inspection and preventive maintenance',
    'Use barricade, signage, supervision or restricted access',
  ],
  PPE: [
    'Provide task-specific PPE based on the hazard',
    'Inspect PPE before use and replace damaged PPE',
  ],
};

export function getPopSuggestions(
  level: PopLevelValue,
  context: {
    hazardText?: string;
    eventText?: string;
    consequenceText?: string;
    existingControl?: string | null;
    equipment?: string[];
  }
): string[] {
  const txt = [
    context.hazardText ?? '',
    context.eventText ?? '',
    context.consequenceText ?? '',
    context.existingControl ?? '',
    ...(context.equipment ?? []),
  ]
    .join(' ')
    .toLowerCase();

  const ideas = [...(BASE_POP_IDEAS[level] ?? [])];

  if (/grind|particle|spark|disc/.test(txt)) {
    if (level === 'ELIMINATION')
      ideas.unshift('Eliminate unnecessary grinding by improving fit-up / fabrication accuracy where practicable');
    if (level === 'SUBSTITUTION')
      ideas.unshift('Use a lower-risk finishing method or tool where practicable');
    if (level === 'ENGINEERING')
      ideas.unshift(
        'Use an effective grinder guard',
        'Install particle / spark containment screen',
        'Use local dust extraction where applicable'
      );
    if (level === 'ADMINISTRATIVE')
      ideas.unshift(
        'Inspect grinding disc before use',
        'Verify correct disc type and RPM rating',
        'Secure the workpiece before grinding'
      );
    if (level === 'PPE')
      ideas.unshift('Safety glasses plus face shield suitable for grinding', 'Hearing protection where required');
  }

  if (/forklift/.test(txt)) {
    if (level === 'ELIMINATION')
      ideas.unshift('Eliminate unnecessary forklift movement in pedestrian areas');
    if (level === 'SUBSTITUTION')
      ideas.unshift('Use a lower-risk material handling method where practicable');
    if (level === 'ENGINEERING')
      ideas.unshift(
        'Provide physical pedestrian / forklift segregation',
        'Provide reversing warning and visibility aids',
        'Install speed-limiting or proximity-warning devices where practicable'
      );
    if (level === 'ADMINISTRATIVE')
      ideas.unshift(
        'Implement traffic management plan',
        'Use trained / authorised forklift operators',
        'Perform daily forklift inspection'
      );
    if (level === 'PPE') ideas.unshift('High-visibility clothing for exposed pedestrians');
  }

  if (/crane|lifting|suspended load|chain block|hoist/.test(txt)) {
    if (level === 'ELIMINATION')
      ideas.unshift('Eliminate lifting by assembling at ground level where practicable');
    if (level === 'SUBSTITUTION')
      ideas.unshift('Use a safer lifting method or lifting device suited to the load');
    if (level === 'ENGINEERING')
      ideas.unshift(
        'Use certified lifting equipment and accessories',
        'Provide tag lines / load-control devices where suitable'
      );
    if (level === 'ADMINISTRATIVE')
      ideas.unshift(
        'Prepare lifting plan where required',
        'Use competent rigger / signaler / banksman',
        'Establish exclusion zone beneath suspended loads'
      );
    if (level === 'PPE') ideas.unshift('Safety helmet and safety footwear suitable for lifting operations');
  }

  if (/chemical|solvent|vapour|fume|dust|acid|alkali/.test(txt)) {
    if (level === 'ELIMINATION')
      ideas.unshift('Eliminate use of the hazardous chemical where practicable');
    if (level === 'SUBSTITUTION')
      ideas.unshift('Substitute with a less hazardous chemical or lower-volatility product');
    if (level === 'ENGINEERING')
      ideas.unshift(
        'Use closed transfer / containment',
        'Provide local exhaust ventilation',
        'Provide bunding / secondary containment'
      );
    if (level === 'ADMINISTRATIVE')
      ideas.unshift(
        'Ensure current SDS is available',
        'Implement chemical handling procedure',
        'Provide spill response procedure and training'
      );
    if (level === 'PPE')
      ideas.unshift(
        'Use chemical-resistant gloves / eye protection / respiratory protection as determined by assessment'
      );
  }

  if (/height|fall|edge|roof|scaffold/.test(txt)) {
    if (level === 'ELIMINATION') ideas.unshift('Perform the task from ground level where practicable');
    if (level === 'SUBSTITUTION')
      ideas.unshift('Use a safer access method such as MEWP where suitable');
    if (level === 'ENGINEERING')
      ideas.unshift('Provide guardrails / edge protection', 'Provide certified anchorage / fall-arrest system');
    if (level === 'ADMINISTRATIVE')
      ideas.unshift(
        'Implement work-at-height permit / procedure',
        'Inspect access and fall-protection equipment before use'
      );
    if (level === 'PPE')
      ideas.unshift(
        'Full body harness with suitable lanyard / fall-arrest system connected to an approved anchorage point; never hook the lanyard back to the worker’s own body'
      );
  }

  if (/noise/.test(txt)) {
    if (level === 'ELIMINATION') ideas.unshift('Eliminate unnecessary noisy work or source');
    if (level === 'SUBSTITUTION') ideas.unshift('Use lower-noise equipment / process');
    if (level === 'ENGINEERING')
      ideas.unshift('Install acoustic enclosure / barrier', 'Isolate vibration / noisy equipment');
    if (level === 'ADMINISTRATIVE')
      ideas.unshift('Limit exposure duration', 'Implement hearing conservation measures');
    if (level === 'PPE') ideas.unshift('Provide suitable hearing protection');
  }

  if (/manual handling|ergonomic|awkward|repetitive|vibration/.test(txt)) {
    if (level === 'ELIMINATION') ideas.unshift('Eliminate unnecessary manual handling / repetitive task');
    if (level === 'SUBSTITUTION')
      ideas.unshift('Use lighter materials / lower-vibration tools where practicable');
    if (level === 'ENGINEERING')
      ideas.unshift('Use mechanical handling aid', 'Adjust work height / workstation design');
    if (level === 'ADMINISTRATIVE')
      ideas.unshift('Use job rotation / work-rest schedule', 'Provide manual handling / ergonomic training');
    if (level === 'PPE') ideas.unshift('Use task-specific PPE only where it provides a real additional benefit');
  }

  return Array.from(new Set(ideas));
}

export function buildCriticalPrecautions(
  severity: number | null | undefined,
  existingControl?: string | null,
  popDescriptions: string[] = []
): string[] {
  if (!severity || Number(severity) < 4) return [];
  const combined = `${existingControl ?? ''} ${popDescriptions.join(' ')}`;
  const items: string[] = [
    Number(severity) === 5
      ? 'Catastrophic consequence potential: management attention is required before work proceeds.'
      : 'Major consequence potential: verify critical controls before work starts and maintain them throughout the task.',
  ];

  if (/harness|lanyard|fall arrest|lifeline/i.test(combined)) {
    items.push(
      'Safety harness/lanyard must be connected to an approved anchorage point or lifeline intended for fall arrest. Do not hook the lanyard to the worker’s own body, loose/temporary items, or an unverified structure.',
      'Maintain continuous protection (100% tie-off where applicable) during movement or transfer between anchor points.'
    );
  }
  if (/lifting|crane|suspended load/i.test(combined)) {
    items.push(
      'No person shall stand or pass under a suspended load; verify lifting accessories and exclusion zone.'
    );
  }
  if (/electrical|isolation|loto/i.test(combined)) {
    items.push(
      'Positively verify energy isolation before work; do not rely only on switches, labels or verbal confirmation.'
    );
  }
  return items;
}

export interface SwpInputHazard {
  category: HazardCategoryValue;
  hazardText: string;
  eventText: string;
  consequenceText: string;
  existingControl?: string | null;
  likelihood: number;
  severity: number;
  rmn: number;
  residualL?: number | null;
  residualS?: number | null;
  residualRmn?: number | null;
  controls: Array<{
    popLevel: PopLevelValue;
    description: string;
    status: ControlStatusValue;
  }>;
}

export interface SwpInputActivity {
  id: string;
  name: string;
  equipment: string[];
  naCategories?: Record<string, { reason?: string } | string>;
  hazards: SwpInputHazard[];
}

export interface SwpInputAssessment {
  referenceNo: string;
  revision: number;
  status: string;
  processName: string;
  department?: string | null;
  location?: string | null;
  assessmentDate: string;
  assessorName?: string | null;
  reviewerName?: string | null;
  approverName?: string | null;
  equipmentList?: string[];
}

export interface SwpProcedureRow {
  phase: 'Before Work' | 'During Work' | 'After Work';
  workSequence: string;
  hazardEvent: string;
  safeMethodControl: string;
  responsiblePerson: string;
}

export interface SwpSection {
  number: number;
  title: string;
  items?: string[];
  text?: string;
  rows?: SwpProcedureRow[];
}

export interface SwpDocumentBody {
  title: string;
  isFinal: boolean;
  statusLabel: string;
  missingFields: string[];
  meta: {
    swpTitle: string;
    hirarcReference: string;
    processName: string;
    departmentLocation: string;
    revision: number;
    effectiveDate: string;
    preparedBy: string;
    reviewedApprovedBy: string;
  };
  sections: SwpSection[];
  hazardsTable: Array<{
    category: string;
    hazard: string;
    event: string;
    consequence: string;
    existingControl: string;
    l: number;
    s: number;
    rmn: number;
  }>;
}

export function evaluateActivityCompleteness(activity: SwpInputActivity): {
  complete: boolean;
  missing: string[];
} {
  const missing: string[] = [];
  if (!activity.name?.trim()) missing.push('Activity name');
  const hazards = activity.hazards ?? [];
  if (hazards.length === 0) missing.push('Hazard assessment');
  if (hazards.some((h) => !h.hazardText || !h.eventText || !h.consequenceText)) {
    missing.push('Hazard / Event / Consequence');
  }
  if (hazards.some((h) => !h.existingControl)) missing.push('Existing Controls');
  if (hazards.some((h) => !h.likelihood)) missing.push('Table 1 / Likelihood');
  if (hazards.some((h) => !h.severity)) missing.push('Severity');
  if (hazards.some((h) => !h.rmn)) missing.push('Initial RMN');
  if (hazards.some((h) => !h.controls || h.controls.length === 0)) {
    missing.push('Additional Controls / POP');
  }
  if (hazards.some((h) => !h.residualL || !h.residualS)) missing.push('Residual Risk');

  return {
    complete: missing.length === 0,
    missing: Array.from(new Set(missing)),
  };
}

export function calculateAssessmentProgress(activities: SwpInputActivity[]): number {
  if (!activities || activities.length === 0) return 0;
  const totalCategories = activities.length * HAZARD_CATEGORIES.length;
  let doneCategories = 0;
  let totalHazards = 0;
  let residualDone = 0;

  for (const act of activities) {
    const naMap = act.naCategories ?? {};
    for (const cat of HAZARD_CATEGORIES) {
      const hasHazard = act.hazards.some((h) => h.category === cat);
      const isNa = Boolean(naMap[cat]);
      if (hasHazard || isNa) doneCategories += 1;
    }
    for (const h of act.hazards) {
      totalHazards += 1;
      if (h.residualL && h.residualS) residualDone += 1;
    }
  }

  return Math.round(((doneCategories + residualDone) / Math.max(1, totalCategories + totalHazards)) * 100);
}

function deriveSwpPpe(hazards: SwpInputHazard[]): string[] {
  const out = new Set<string>();
  for (const h of hazards) {
    const txt = [
      h.hazardText,
      h.eventText,
      h.consequenceText,
      ...h.controls.map((c) => c.description),
    ]
      .join(' ')
      .toLowerCase();
    if (/grind|particle|spark/.test(txt)) {
      out.add('Safety glasses');
      out.add('Face shield');
    }
    if (/noise/.test(txt)) out.add('Hearing protection');
    if (/chemical|solvent|acid|alkali/.test(txt)) {
      out.add('Chemical-resistant gloves');
      out.add('Eye / face protection');
    }
    if (/height|fall/.test(txt)) {
      out.add('Full body harness / fall-arrest system where applicable');
    }
    if (/lifting|crane|suspended/.test(txt)) {
      out.add('Safety helmet');
      out.add('Safety footwear');
    }
    if (/weld/.test(txt)) {
      out.add('Welding helmet / suitable eye protection');
      out.add('Welding gloves');
    }
  }
  return Array.from(out);
}

function deriveSwpEmergency(hazards: SwpInputHazard[]): string[] {
  const items = new Set<string>([
    'Stop work and make the area safe if conditions become unsafe',
    'Report incident / abnormal condition to supervisor',
    'Provide first aid and escalate for medical assistance when required',
  ]);
  const txt = hazards.map((h) => `${h.hazardText} ${h.eventText}`).join(' ').toLowerCase();
  if (/fire|flammable|ignition|spark/.test(txt)) {
    items.add(
      'Raise alarm and follow workplace fire emergency procedure; use suitable fire-fighting equipment only if trained and safe to do so'
    );
  }
  if (/chemical|spill|leak/.test(txt)) {
    items.add(
      'Isolate the area and follow spill / release response procedure; refer chemical-health exposure concerns for CHRA where applicable'
    );
  }
  if (/height|fall/.test(txt)) {
    items.add('Activate work-at-height rescue arrangement; do not rely on improvised rescue');
  }
  if (/lifting|crane|suspended/.test(txt)) {
    items.add('Stop lifting operation, secure the load where possible and maintain exclusion zone');
  }
  return Array.from(items);
}

function deriveSwpProhibited(hazards: SwpInputHazard[]): string[] {
  const items = new Set<string>([
    'Do not bypass guards, interlocks or safety devices',
    'Do not use defective or unauthorised equipment',
    'Do not continue work when critical controls are not available or effective',
  ]);
  const txt = hazards
    .map((h) => `${h.hazardText} ${h.eventText} ${h.controls.map((c) => c.description).join(' ')}`)
    .join(' ')
    .toLowerCase();
  if (/height|fall|harness/.test(txt)) {
    items.add('Do not hook a fall-arrest lanyard back to the worker’s own body or to an unverified anchorage');
  }
  if (/lifting|suspended/.test(txt)) {
    items.add('Do not stand or pass under a suspended load');
  }
  if (/grind|disc/.test(txt)) {
    items.add('Do not use a damaged, unsuitable or incorrectly rated grinding disc');
  }
  return Array.from(items);
}

/**
 * Builds the 19-section DOSH-aligned Safe Work Procedure (SWP) document from live HIRARC data.
 */
export function buildSwpDocumentData(
  assessment: SwpInputAssessment,
  activity: SwpInputActivity
): SwpDocumentBody {
  const hazards = activity.hazards ?? [];
  const completeness = evaluateActivityCompleteness(activity);
  const isFinal = completeness.complete;
  const statusLabel = isFinal
    ? 'FINAL SWP — ACTIVITY ASSESSMENT COMPLETED'
    : 'DRAFT SWP — HIRARC INCOMPLETE';

  const equipment =
    activity.equipment && activity.equipment.length > 0
      ? activity.equipment
      : (assessment.equipmentList ?? []);
  const ppe = deriveSwpPpe(hazards);

  const critical = hazards.flatMap((h) =>
    buildCriticalPrecautions(
      h.severity,
      h.existingControl,
      h.controls.map((c) => c.description)
    )
  );

  const popSummary = hazards.flatMap((h) =>
    h.controls
      .filter((c) => c.description.trim() && c.status !== 'NOT_APPLICABLE' && c.status !== 'REJECTED')
      .map((c) => `${POP_LEVEL_LABELS[c.popLevel] ?? c.popLevel}: ${c.description}`)
  );

  const procedureRows: SwpProcedureRow[] = [
    {
      phase: 'Before Work',
      workSequence: 'Review HIRARC / SWP and confirm work scope',
      hazardEvent: 'Uncontrolled start / missing precautions',
      safeMethodControl:
        'Conduct pre-work briefing; verify required controls, competency, equipment condition and work area readiness',
      responsiblePerson: 'Supervisor / Person in Charge',
    },
  ];
  if (equipment.length > 0) {
    procedureRows.push({
      phase: 'Before Work',
      workSequence: 'Inspect machinery, equipment and tools',
      hazardEvent: 'Defective / unsuitable equipment',
      safeMethodControl: 'Complete pre-use inspection and remove defective equipment from service',
      responsiblePerson: 'Operator / Technician',
    });
  }
  hazards.forEach((h, i) => {
    const activeControls = h.controls
      .filter((c) => c.description.trim() && c.status !== 'NOT_APPLICABLE' && c.status !== 'REJECTED')
      .map((c) => c.description);
    procedureRows.push({
      phase: 'During Work',
      workSequence: `Perform activity step ${i + 1}: ${h.hazardText || 'Hazard-controlled work'}`,
      hazardEvent: h.eventText || 'Pending event',
      safeMethodControl:
        `${h.existingControl || 'Existing controls pending'}` +
        (activeControls.length ? ` | Additional controls: ${activeControls.join('; ')}` : ''),
      responsiblePerson: 'Worker / Operator / Supervisor',
    });
  });
  procedureRows.push({
    phase: 'After Work',
    workSequence: 'Complete activity and restore area',
    hazardEvent: 'Residual hazards / poor housekeeping',
    safeMethodControl:
      'Stop equipment safely, restore guards/isolation as applicable, remove waste/tools and hand over work area',
    responsiblePerson: 'Worker / Supervisor',
  });

  const emergency = deriveSwpEmergency(hazards);
  const prohibited = deriveSwpProhibited(hazards);
  const approvalSummary =
    assessment.approverName
      ? `Approved by ${assessment.approverName}`
      : assessment.reviewerName
        ? `Reviewed by ${assessment.reviewerName} (Pending Approver)`
        : 'Pending approval workflow';

  const meta = {
    swpTitle: activity.name || 'Pending',
    hirarcReference: assessment.referenceNo || 'Pending',
    processName: assessment.processName || 'Pending',
    departmentLocation: `${assessment.department || '—'} / ${assessment.location || '—'}`,
    revision: assessment.revision ?? 0,
    effectiveDate: assessment.assessmentDate || 'Pending',
    preparedBy: assessment.assessorName || 'Risk Assessor',
    reviewedApprovedBy: approvalSummary,
  };

  const sections: SwpSection[] = [
    {
      number: 1,
      title: 'Document Control',
      items: [
        `SWP Title: ${meta.swpTitle}`,
        `HIRARC Reference: ${meta.hirarcReference}`,
        `Process: ${meta.processName}`,
        `Department / Location: ${meta.departmentLocation}`,
        `Revision: ${meta.revision}`,
        `Effective Date: ${meta.effectiveDate}`,
        `Prepared By: ${meta.preparedBy}`,
        `Reviewed / Approved By: ${meta.reviewedApprovedBy}`,
      ],
    },
    {
      number: 2,
      title: 'Purpose',
      text: `To define the safe method for carrying out ${activity.name || 'this activity'} while controlling identified occupational safety and health risks.`,
    },
    {
      number: 3,
      title: 'Scope',
      text: `This SWP applies only to the activity ${activity.name || 'Pending'} within the process ${assessment.processName || 'Pending'} at ${assessment.location || 'the assessed workplace'}.`,
    },
    {
      number: 4,
      title: 'Definitions / Abbreviations',
      items: [
        'HIRARC — Hazard Identification, Risk Assessment and Risk Control',
        'SWP — Safe Work Procedure',
        'POP — Principles of Prevention',
        'PPE — Personal Protective Equipment',
      ],
    },
    {
      number: 5,
      title: 'Responsibilities',
      items: [
        'Manager / Project Manager: ensure resources and controls are available',
        'Supervisor / Person in Charge: brief workers, verify controls and stop unsafe work',
        'Competent / authorised person: perform regulated or competency-dependent tasks where applicable',
        'Worker / Operator / Technician: follow this SWP, use controls and report unsafe conditions',
        'Contractor: comply with site rules, permits and this activity-specific SWP where applicable',
      ],
    },
    {
      number: 6,
      title: 'Competency / Training Requirements',
      items: [
        'Site / workplace induction',
        'Task-specific training and briefing',
        'Competency / authorisation required by law, equipment or company procedure where applicable',
      ],
    },
    {
      number: 7,
      title: 'Machinery, Equipment & Tools',
      items: equipment,
    },
    {
      number: 8,
      title: 'Materials / Substances',
      text: 'For general HIRARC, chemical hazards focus on physical / physicochemical hazards such as fire, explosion, ignition, violent reaction and pressure release. Potential chemical-health exposure should be flagged for CHRA consideration under USECHH Regulations 2000.',
    },
    {
      number: 9,
      title: 'Required PPE',
      items: ppe,
    },
    {
      number: 10,
      title: 'Pre-Work Requirements',
      items: [
        'Review current HIRARC and this SWP',
        'Conduct toolbox / pre-work briefing',
        'Verify required permit-to-work where applicable',
        'Verify isolation / LOTO where applicable',
        'Inspect equipment and work area',
        'Establish barricade / exclusion zone where required',
        'Confirm emergency arrangements and required competency',
      ],
    },
    {
      number: 11,
      title: 'Safe Work Procedure — Step by Step',
      rows: procedureRows,
    },
    {
      number: 12,
      title: 'Critical Safety Precautions',
      items: Array.from(new Set(critical)),
    },
    {
      number: 13,
      title: 'Additional Controls / POP',
      items: popSummary,
    },
    {
      number: 14,
      title: 'Emergency Response',
      items: emergency,
    },
    {
      number: 15,
      title: 'Prohibited Actions / Do Not',
      items: prohibited,
    },
    {
      number: 16,
      title: 'Inspection / Monitoring',
      items: [
        'Supervisor to verify controls remain implemented and effective',
        'Stop work if workplace conditions change or critical controls fail',
        'Inspect machinery / tools at required frequency',
        'Review this SWP when task, equipment, material or environment changes',
      ],
    },
    {
      number: 17,
      title: 'Completion / Housekeeping / Restoration',
      items: [
        'Stop and isolate equipment safely',
        'Restore guards / safety devices',
        'Remove tools, materials and waste',
        'Clean the work area',
        'Remove barricades / isolation only when authorised and safe',
        'Hand over the work area where applicable',
      ],
    },
    {
      number: 18,
      title: 'References',
      items: [
        'Occupational Safety and Health Act 1994 and applicable amendments',
        'Applicable Malaysian OSH regulations and DOSH guidance',
        'Current activity HIRARC',
        'Manufacturer instructions / manuals',
        'Applicable permit-to-work and company procedures',
      ],
    },
    {
      number: 19,
      title: 'Attachments / Appendices',
      items: [
        'Pre-use inspection checklist where applicable',
        'Permit-to-work where applicable',
        'Equipment / machinery checklist',
        'Emergency / rescue flow where applicable',
        'Toolbox briefing / acknowledgement record',
      ],
    },
  ];

  return {
    title: `${activity.name || 'Activity'} — Safe Work Procedure`,
    isFinal,
    statusLabel,
    missingFields: completeness.missing,
    meta,
    sections,
    hazardsTable: hazards.map((h) => ({
      category: HAZARD_CATEGORY_LABELS[h.category] ?? h.category,
      hazard: h.hazardText || 'Pending',
      event: h.eventText || 'Pending',
      consequence: h.consequenceText || 'Pending',
      existingControl: h.existingControl || 'Pending',
      l: h.likelihood,
      s: h.severity,
      rmn: h.rmn,
    })),
  };
}
