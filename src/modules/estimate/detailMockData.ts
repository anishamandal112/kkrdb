// src/modules/estimate/detailMockData.ts
import type { Estimate, EstimateDetailData, BOQSection, RateAnalysisRow, CostBreakup, RevisionEntry } from './types';

function boqItem(
  slNo: number,
  description: string,
  unit: string,
  quantity: number,
  ssrRate: number,
  marketRate: number,
  remarks?: string,
) {
  return {
    slNo,
    description,
    unit,
    quantity,
    ssrRate,
    ssrAmount: Math.round(quantity * ssrRate),
    marketRate,
    marketAmount: Math.round(quantity * marketRate),
    remarks,
  };
}

// ── Per-category BOQ data ────────────────────────────────────

const ROADS_BOQ: BOQSection[] = [
  {
    name: 'A — Site Clearance & Earthwork',
    items: [
      boqItem(1, 'Site clearance, cutting of bushes, uprooting of stumps, removal of debris', 'LS', 1, 45000, 48500),
      boqItem(2, 'Excavation in ordinary soil, depth up to 1.5 m, including disposal up to 50m lead', 'm³', 680, 188, 198),
      boqItem(3, 'Filling in earth in embankment, watering and compacting in layers of 200mm', 'm³', 520, 122, 132),
      boqItem(4, 'Compaction of subgrade with vibratory roller, 4 passes', 'm²', 2850, 38, 41),
    ],
  },
  {
    name: 'B — Sub-base & Base Course',
    items: [
      boqItem(5, 'Granular sub-base (GSB) — Zone-II material, 200mm compacted thickness', 'm³', 570, 1420, 1490, 'Meets MoRTH Table 400-1'),
      boqItem(6, 'Wet Mix Macadam (WMM) 1st coat, 100mm thickness', 'm³', 285, 2150, 2280),
      boqItem(7, 'Wet Mix Macadam (WMM) 2nd coat, 75mm thickness', 'm³', 213.75, 2280, 2390),
      boqItem(8, 'Prime coat with bitumen emulsion at 0.8 kg/m²', 'm²', 2850, 52, 57),
    ],
  },
  {
    name: 'C — CC Pavement',
    items: [
      boqItem(9, 'PCC M-15 grade DLC (Dry Lean Concrete), 75mm thick', 'm²', 2850, 215, 225),
      boqItem(10, 'RCC M-25 grade pavement, 150mm thick, including finishing', 'm²', 2850, 895, 925, 'Dowel bars at 45cm c/c'),
      boqItem(11, 'Expansion joints, 20mm wide with polysulphide sealant', 'm', 285, 145, 158),
      boqItem(12, 'Construction joints with water bar, 150mm wide PVC', 'm', 95, 425, 450),
    ],
  },
  {
    name: 'D — Drainage Works',
    items: [
      boqItem(13, 'Brick masonry catch water drains in CM 1:5, plastered inside', 'm³', 38, 4850, 5100),
      boqItem(14, 'RCC pipe culvert NP3-class 450mm dia, including BF&CD', 'm', 9, 8200, 8650),
      boqItem(15, 'Boulder pitching in side drains, 300mm thick', 'm³', 22, 2100, 2250),
      boqItem(16, 'RCC toe wall M-20, including formwork and backfilling', 'm³', 12, 6800, 7100),
    ],
  },
  {
    name: 'E — Miscellaneous & Safety Works',
    items: [
      boqItem(17, 'Thermoplastic road markings, white/yellow, 3mm thick', 'm²', 95, 485, 510),
      boqItem(18, 'Mild steel kilometre stones, painted with retro-reflective sheeting', 'nos', 2, 3500, 3800),
      boqItem(19, 'MS safety railings, 1.1m height, painted with two coats', 'm', 40, 2800, 3050),
      boqItem(20, 'Project name board (MS fabricated, 1.8×1.2m)', 'nos', 2, 12500, 13200),
    ],
  },
];

const BUILDINGS_BOQ: BOQSection[] = [
  {
    name: 'A — Sub-structure Works',
    items: [
      boqItem(1, 'Excavation for foundation in ordinary soil, depth up to 1.5m', 'm³', 380, 188, 198),
      boqItem(2, 'PCC M-10 in foundation bed, 150mm thick', 'm³', 28, 4200, 4400),
      boqItem(3, 'RCC M-20 in isolated footings, including steel (130 kg/m³)', 'm³', 52, 8950, 9350),
      boqItem(4, 'Brick masonry in foundation below plinth, CM 1:5', 'm³', 65, 5800, 6100),
      boqItem(5, 'Damp-proof course, 50mm thick, 1:1.5:3', 'm²', 420, 285, 295),
    ],
  },
  {
    name: 'B — Super-structure — RCC Work',
    items: [
      boqItem(6, 'RCC M-20 in columns, including formwork and steel (180 kg/m³)', 'm³', 38, 12500, 13100),
      boqItem(7, 'RCC M-20 in beams, including formwork and steel (160 kg/m³)', 'm³', 45, 11800, 12400),
      boqItem(8, 'RCC M-20 in slab, 125mm thick, including formwork and steel', 'm²', 850, 1850, 1940),
      boqItem(9, 'RCC M-20 in staircase (waist slab, steps)', 'm³', 12, 14200, 14850),
    ],
  },
  {
    name: 'C — Brick Masonry & Plastering',
    items: [
      boqItem(10, 'Brick masonry in superstructure, CM 1:6, 230mm thick', 'm³', 185, 5950, 6250),
      boqItem(11, 'Internal wall plastering, CM 1:4, 12mm thick', 'm²', 2200, 185, 195),
      boqItem(12, 'External plastering, CM 1:4, 20mm thick with waterproofing compound', 'm²', 1150, 220, 232),
    ],
  },
  {
    name: 'D — Flooring & Dado',
    items: [
      boqItem(13, 'Vitrified tiles 600×600, 9mm thick, including bedding CM 1:4', 'm²', 780, 850, 895),
      boqItem(14, 'Ceramic tiles dado, 300×450mm, 8mm thick, for toilets', 'm²', 145, 685, 720),
      boqItem(15, 'Skirting, vitrified tiles 600×100mm', 'm', 460, 145, 158),
    ],
  },
  {
    name: 'E — Doors, Windows & Painting',
    items: [
      boqItem(16, 'MS hollow steel door frames, 100×50mm section, painted', 'nos', 24, 4800, 5100),
      boqItem(17, 'Flush doors, 35mm thick, IS-2202, painted', 'nos', 24, 6500, 6850),
      boqItem(18, 'Aluminium windows, powder-coated, with glazing', 'm²', 95, 3800, 4050),
      boqItem(19, 'External painting, acrylic emulsion, two coats over primer', 'm²', 1150, 95, 102),
      boqItem(20, 'Internal painting, distemper over putty, two coats', 'm²', 2200, 52, 57),
    ],
  },
];

const WATER_SUPPLY_BOQ: BOQSection[] = [
  {
    name: 'A — Overhead Tank (OHT) Construction',
    items: [
      boqItem(1, 'RCC M-25 OHT 1,00,000 litre capacity on 12m staging, including staging columns, bracing', 'LS', 1, 4800000, 5050000),
      boqItem(2, 'Internal waterproofing treatment (Kryton/Xypex type)', 'LS', 1, 285000, 298000),
      boqItem(3, 'External painting with epoxy-based paint, 2 coats', 'LS', 1, 42000, 46000),
    ],
  },
  {
    name: 'B — Pump House',
    items: [
      boqItem(4, 'RCC framed pump house, 6m×4m, including brick infill walls, roofing', 'LS', 1, 580000, 612000),
      boqItem(5, 'Submersible pumps, 5 HP, IS-8034, with starter panel', 'nos', 2, 125000, 131000, 'One standby'),
    ],
  },
  {
    name: 'C — Rising Main & Distribution Network',
    items: [
      boqItem(6, 'GI pipe class "C", 100mm dia, including fittings and jointing', 'm', 280, 1850, 1940),
      boqItem(7, 'HDPE pipe PN-10, 90mm dia, supply and laying', 'm', 4800, 185, 196),
      boqItem(8, 'HDPE pipe PN-10, 63mm dia, supply and laying', 'm', 3200, 125, 132),
      boqItem(9, 'HDPE pipe PN-6, 50mm dia, supply and laying (house connections)', 'm', 1800, 88, 94),
    ],
  },
  {
    name: 'D — Valves, Fittings & Allied Works',
    items: [
      boqItem(10, 'Sluice valves, 100mm, PN-16 flanged, CI body', 'nos', 18, 8500, 8950),
      boqItem(11, 'Air release valves, 50mm dia', 'nos', 12, 4200, 4450),
      boqItem(12, 'Meter chambers with water meter, 20mm, domestic type', 'nos', 340, 2800, 2950),
      boqItem(13, 'Reinforced cement concrete thrust blocks at bends', 'nos', 24, 3500, 3680),
    ],
  },
  {
    name: 'E — Electrification & Testing',
    items: [
      boqItem(14, 'HT power supply line, transformer 25 KVA, incl. service connection', 'LS', 1, 380000, 398000),
      boqItem(15, 'Hydrostatic pressure testing of pipeline at 1.5× working pressure', 'LS', 1, 85000, 89000),
      boqItem(16, 'Disinfection with chlorine, post-commissioning', 'LS', 1, 28000, 31000),
    ],
  },
];

const IRRIGATION_BOQ: BOQSection[] = [
  {
    name: 'A — Tank Bund Restoration',
    items: [
      boqItem(1, 'Desilting of tank bed, removal of silt up to 0.5m depth, lead up to 100m', 'm³', 4800, 95, 102),
      boqItem(2, 'Earthwork in bund strengthening, earth from borrowed pits, compacted', 'm³', 1250, 148, 158),
      boqItem(3, 'Stone pitching on upstream face of bund, 300mm dry rubble', 'm²', 680, 580, 612),
      boqItem(4, 'Grass turfing on downstream slope', 'm²', 520, 35, 38),
    ],
  },
  {
    name: 'B — Sluice Works',
    items: [
      boqItem(5, 'RCC M-20 sluice barrel, 600mm dia, 12m length', 'm', 12, 8500, 8950),
      boqItem(6, 'CI sluice gate, 600mm, hand-wheel operated with rising spindle', 'nos', 2, 55000, 58000),
      boqItem(7, 'Concrete apron, M-20, downstream of sluice', 'm²', 45, 1850, 1940),
    ],
  },
  {
    name: 'C — Surplus Weir',
    items: [
      boqItem(8, 'Masonry surplus weir crest, lime mortar, dressed stone', 'm³', 68, 5800, 6100),
      boqItem(9, 'Rubble masonry flank walls', 'm³', 42, 4850, 5100),
      boqItem(10, 'Bed protection downstream, boulder apron 500mm thick', 'm²', 95, 850, 895),
    ],
  },
  {
    name: 'D — Feeder Channel Restoration',
    items: [
      boqItem(11, 'Clearing & desilting feeder channel', 'm³', 1100, 82, 88),
      boqItem(12, 'Stone pitching of channel bed and sides, 250mm dry', 'm²', 480, 480, 505),
      boqItem(13, 'RCC drop structures at gradient breaks, M-20', 'nos', 4, 45000, 47500),
    ],
  },
];

const SANITATION_BOQ: BOQSection[] = [
  {
    name: 'A — Foundation & Sub-structure',
    items: [
      boqItem(1, 'Excavation in ordinary soil for block foundation', 'm³', 180, 188, 198),
      boqItem(2, 'PCC M-10, 150mm thick in foundation bed', 'm³', 14, 4200, 4400),
      boqItem(3, 'RCC M-20 raft foundation, 150mm thick', 'm²', 220, 1650, 1725),
    ],
  },
  {
    name: 'B — Superstructure',
    items: [
      boqItem(4, 'Precast concrete walling panels, 100mm thick, 1.8m ht', 'm²', 680, 850, 895, 'Factory-made, IS-456'),
      boqItem(5, 'RCC M-20 lintel over door openings', 'm', 45, 680, 715),
      boqItem(6, 'RCC M-20 roof slab, 100mm thick, including waterproofing', 'm²', 220, 1750, 1840),
      boqItem(7, 'Internal plastering, CM 1:4, 12mm thick', 'm²', 580, 185, 196),
    ],
  },
  {
    name: 'C — Sanitary Fixtures',
    items: [
      boqItem(8, 'Indian WC pan with cistern, white vitreous china', 'nos', 8, 3200, 3380),
      boqItem(9, 'Urinals, half-channel type, with flush pipe', 'nos', 4, 1850, 1950),
      boqItem(10, 'Wash basins, wall-mounted, 550×450mm', 'nos', 4, 2800, 2950),
      boqItem(11, 'GI pipes, 25mm dia, for water supply inside block', 'm', 85, 285, 298),
      boqItem(12, 'uPVC soil pipe, 110mm dia, including P-traps and fittings', 'm', 48, 385, 408),
    ],
  },
  {
    name: 'D — Septic Tank & Soak Pit',
    items: [
      boqItem(13, 'RCC M-20 septic tank 3000 litre capacity, with RCC cover slab', 'nos', 2, 45000, 47500),
      boqItem(14, 'Soak pit, 1.5m dia, 2m deep, rubble filled', 'nos', 2, 12500, 13200),
      boqItem(15, 'GI gate valve, 50mm dia', 'nos', 4, 1800, 1900),
    ],
  },
];

const ELECTRIFICATION_BOQ: BOQSection[] = [
  {
    name: 'A — HT Line Extension',
    items: [
      boqItem(1, '11 KV overhead line, ACSR conductor, including poles and fittings', 'km', 4.2, 380000, 398000, 'PCC poles, 11m length'),
      boqItem(2, 'Distribution transformer 25 KVA, 11/0.433 KV, ONAN type', 'nos', 3, 185000, 194000),
      boqItem(3, 'HT service line tapping from main line with AB cable, 35 sq.mm', 'nos', 3, 28000, 29500),
    ],
  },
  {
    name: 'B — LT Distribution',
    items: [
      boqItem(4, 'LT overhead line, 3-phase 4-wire, ABC cable 25 sq.mm', 'km', 18, 145000, 152000),
      boqItem(5, 'LT service connection, single-phase, to each household', 'nos', 320, 1850, 1940),
      boqItem(6, 'Energy meters, single-phase, smart prepaid type', 'nos', 320, 3200, 3380),
      boqItem(7, 'LT poles, PCC, 8m length, including erection', 'nos', 95, 8500, 8950),
    ],
  },
  {
    name: 'C — Distribution Box & Metering',
    items: [
      boqItem(8, 'Pole-mounted distribution box, 4-way, with MCBs', 'nos', 12, 12500, 13200),
      boqItem(9, 'Energy audit meter at transformer feeder point', 'nos', 3, 18500, 19500),
      boqItem(10, 'Earthing at transformer and distribution points, GI plate type', 'nos', 9, 4800, 5050),
    ],
  },
  {
    name: 'D — Street Lighting',
    items: [
      boqItem(11, 'LED street light 30W, IP-65, on 6m GI pole', 'nos', 48, 8500, 8950, 'Solar-assisted optional'),
      boqItem(12, 'LT cable, 3-phase 4-core 16 sq.mm armoured, for street lighting circuit', 'm', 1800, 185, 196),
      boqItem(13, 'Automatic timer controller for street lighting', 'nos', 4, 4500, 4750),
    ],
  },
];

function getBOQByCategory(cat: string): BOQSection[] {
  switch (cat) {
    case 'Roads':         return ROADS_BOQ;
    case 'Buildings':     return BUILDINGS_BOQ;
    case 'Water Supply':  return WATER_SUPPLY_BOQ;
    case 'Irrigation':    return IRRIGATION_BOQ;
    case 'Sanitation':    return SANITATION_BOQ;
    case 'Electrification': return ELECTRIFICATION_BOQ;
    default:              return ROADS_BOQ;
  }
}

function getRateAnalysis(cat: string): RateAnalysisRow[] {
  const rows: { component: string; unit: string; quantity: number; ssrRate: number; marketRate: number }[] =
    cat === 'Roads'
      ? [
          { component: 'Ordinary Portland Cement (OPC 43)',  unit: 'bag (50kg)', quantity: 1850, ssrRate: 385,   marketRate: 395   },
          { component: 'Coarse Aggregate (20mm down)',       unit: 'cum',        quantity: 320,  ssrRate: 1480,  marketRate: 1550  },
          { component: 'Fine Aggregate (M-sand)',            unit: 'cum',        quantity: 185,  ssrRate: 1250,  marketRate: 1320  },
          { component: 'HYSD Steel (Fe-500)',                unit: 'MT',         quantity: 8.5,  ssrRate: 58000, marketRate: 61000 },
          { component: 'Mason Grade-I',                      unit: 'day',        quantity: 480,  ssrRate: 685,   marketRate: 720   },
          { component: 'Unskilled Labour',                   unit: 'day',        quantity: 1200, ssrRate: 445,   marketRate: 468   },
          { component: 'JCB / Excavator (Hire charges)',    unit: 'hour',       quantity: 85,   ssrRate: 1850,  marketRate: 1920  },
          { component: 'Vibratory Road Roller (8-10T)',      unit: 'hour',       quantity: 120,  ssrRate: 2200,  marketRate: 2300  },
          { component: 'Concrete Mixer (0.5 m³)',           unit: 'hour',       quantity: 220,  ssrRate: 480,   marketRate: 510   },
        ]
      : cat === 'Buildings'
      ? [
          { component: 'Ordinary Portland Cement (OPC 43)',  unit: 'bag (50kg)', quantity: 3200, ssrRate: 385,   marketRate: 395   },
          { component: 'Coarse Aggregate (20mm down)',       unit: 'cum',        quantity: 540,  ssrRate: 1480,  marketRate: 1550  },
          { component: 'HYSD Steel (Fe-500)',                unit: 'MT',         quantity: 28,   ssrRate: 58000, marketRate: 61000 },
          { component: 'Fly Ash Bricks (230×110×75mm)',     unit: 'nos (1000)', quantity: 68,   ssrRate: 7200,  marketRate: 7550  },
          { component: 'Mason Grade-I',                      unit: 'day',        quantity: 850,  ssrRate: 685,   marketRate: 720   },
          { component: 'Carpenter (for formwork)',           unit: 'day',        quantity: 420,  ssrRate: 720,   marketRate: 758   },
          { component: 'Unskilled Labour',                   unit: 'day',        quantity: 2200, ssrRate: 445,   marketRate: 468   },
          { component: 'Tower Crane (Hire charges)',         unit: 'month',      quantity: 4,    ssrRate: 85000, marketRate: 89000 },
          { component: 'Concrete Batching Plant (30m³/hr)', unit: 'day',        quantity: 32,   ssrRate: 4800,  marketRate: 5050  },
        ]
      : [
          { component: 'Ordinary Portland Cement (OPC 43)',  unit: 'bag (50kg)', quantity: 680,  ssrRate: 385,   marketRate: 395   },
          { component: 'Coarse Aggregate (20mm down)',       unit: 'cum',        quantity: 120,  ssrRate: 1480,  marketRate: 1550  },
          { component: 'HYSD Steel (Fe-500)',                unit: 'MT',         quantity: 6.5,  ssrRate: 58000, marketRate: 61000 },
          { component: 'Mason Grade-I',                      unit: 'day',        quantity: 280,  ssrRate: 685,   marketRate: 720   },
          { component: 'Plumber (licensed)',                 unit: 'day',        quantity: 180,  ssrRate: 720,   marketRate: 758   },
          { component: 'Unskilled Labour',                   unit: 'day',        quantity: 680,  ssrRate: 445,   marketRate: 468   },
          { component: 'JCB / Excavator',                   unit: 'hour',       quantity: 45,   ssrRate: 1850,  marketRate: 1920  },
        ];

  return rows.map((r) => {
    const variationPct = parseFloat((((r.marketRate - r.ssrRate) / r.ssrRate) * 100).toFixed(1));
    return {
      ...r,
      variationPct,
      amount: Math.round(r.quantity * r.ssrRate),
    };
  });
}

function getCostBreakup(estimate: Estimate): CostBreakup {
  const base = estimate.revisedEstimateAmount ?? estimate.estimateAmount;
  const civil = Math.round(base * 0.78);
  const labour = Math.round(base * 0.12);
  const machinery = Math.round(base * 0.04);
  const overhead = Math.round(base * 0.02);
  const contingency = Math.round(base * 0.02);
  const gst = Math.round(base * 0.02);
  return { materials: civil, labour, machinery, overhead, contingency, gst };
}

function getRevisionHistory(estimate: Estimate): RevisionEntry[] {
  const history: RevisionEntry[] = [
    {
      revisionNo: 0,
      date: estimate.preparedDate,
      amount: estimate.estimateAmount,
      reason: 'Initial estimate prepared based on preliminary survey and site investigation.',
    },
  ];
  if (estimate.revisedEstimateAmount) {
    history.push({
      revisionNo: 1,
      date: estimate.lastUpdated,
      amount: estimate.revisedEstimateAmount,
      reason: estimate.remarks ?? 'Estimate revised incorporating updated SSR rates and revised scope of work.',
      approvedBy: estimate.tsSanctionedBy,
    });
  }
  return history;
}

function getTechnicalSpecs(estimate: Estimate): { label: string; value: string }[] {
  const base: { label: string; value: string }[] = [
    { label: 'Work Category',        value: estimate.workCategory },
    { label: 'Department',           value: estimate.department },
    { label: 'Financial Year',       value: estimate.financialYear },
    { label: 'Estimate Ref. No.',    value: estimate.id },
    { label: 'Action Plan Ref.',     value: estimate.actionPlanId },
    { label: 'Prepared By',          value: estimate.preparedBy },
    { label: 'Date of Preparation',  value: estimate.preparedDate },
  ];

  const specsByCategory: Record<string, { label: string; value: string }[]> = {
    'Roads': [
      { label: 'Road Class',           value: 'MDR / ODR' },
      { label: 'Design Speed',         value: '60 km/h' },
      { label: 'Carriage Width',       value: '5.5 m (double lane)' },
      { label: 'Pavement Type',        value: 'Cement Concrete (Rigid)' },
      { label: 'Pavement Thickness',   value: '150mm CC + 75mm DLC' },
      { label: 'Design Standard',      value: 'IRC: 44-2017, IRC: 58-2015' },
      { label: 'Subgrade CBR',         value: '>= 8%' },
      { label: 'Design Life',          value: '30 years' },
    ],
    'Buildings': [
      { label: 'Structural System',    value: 'RCC Framed Structure' },
      { label: 'Seismic Zone',         value: 'Zone-III (Telangana)' },
      { label: 'Wind Zone',            value: 'Zone-II' },
      { label: 'Floor Area',           value: '850 m²' },
      { label: 'No. of Floors',        value: 'G+2' },
      { label: 'Design Standard',      value: 'IS:456-2000, IS:1893-2016' },
      { label: 'Live Load',            value: '3.0 kN/m² (office)' },
      { label: 'Fire Rating',          value: '2-hour fire resistance' },
    ],
    'Water Supply': [
      { label: 'Population Served',    value: '3,200 (Design year 2045)' },
      { label: 'Per Capita Supply',    value: '70 LPCD (rural norms)' },
      { label: 'Design Discharge',     value: '5.2 LPS' },
      { label: 'OHT Capacity',         value: '1,00,000 litres' },
      { label: 'Staging Height',       value: '12 m' },
      { label: 'Pipe Material',        value: 'HDPE PN-10 / GI Class-C' },
      { label: 'Design Standard',      value: 'CPHEEO Manual, IS:1172' },
      { label: 'Source',               value: 'Bore well (tested yield 3.8 LPS)' },
    ],
    'Irrigation': [
      { label: 'Tank Capacity',        value: '0.85 Mcum (original)' },
      { label: 'Catchment Area',       value: '12.4 km²' },
      { label: 'Ayacut Area',          value: '95 Ha' },
      { label: 'Sluice Discharge',     value: '0.28 cumecs' },
      { label: 'Surplus Level',        value: 'FTL + 0.6 m freeboard' },
      { label: 'Design Flood',         value: '25-year return period' },
      { label: 'Design Standard',      value: 'CWC Guidelines, IS:11223' },
    ],
    'Sanitation': [
      { label: 'Block Type',           value: 'Community Sanitation Block' },
      { label: 'Units Provided',       value: '8 WC + 4 Urinals + 4 Wash Basins' },
      { label: 'Plinth Area',          value: '220 m²' },
      { label: 'Septic Tank',          value: '3,000 litres (2 units)' },
      { label: 'Structure',            value: 'RCC frame with precast walls' },
      { label: 'Design Standard',      value: 'IS:2470, NBC 2016' },
      { label: 'Accessibility',        value: 'Barrier-free (RPWD Act 2016)' },
    ],
    'Electrification': [
      { label: 'Scheme Type',          value: 'HT/LT Extension & Service Connections' },
      { label: 'No. of Habitations',   value: '50 (as per AAP)' },
      { label: 'Households Connected', value: '~320' },
      { label: 'HT Voltage',           value: '11 KV' },
      { label: 'LT System',            value: '3-phase, 4-wire, 415V' },
      { label: 'Transformer Capacity', value: '3 × 25 KVA' },
      { label: 'Design Standard',      value: 'IE Rules 1956, CEA Regulations 2010' },
    ],
  };

  const catSpecs = specsByCategory[estimate.workCategory] ?? [];
  return [...base, ...catSpecs];
}

export function getDetailMockData(estimate: Estimate): EstimateDetailData {
  return {
    assignedEngineer: 'Shri K. Reddy, SE (Technical Cell)',
    scrutinyStartDate: estimate.preparedDate,
    scrutinyDeadline: new Date(
      new Date(estimate.preparedDate).getTime() + 21 * 86400000,
    ).toISOString().split('T')[0],
    reviewerRemarks: estimate.remarks
      ?? 'Estimate is under primary scrutiny. BOQ quantities to be verified against site measurements. Rate analysis to be cross-checked with current SSR 2024-25.',
    boqSections: getBOQByCategory(estimate.workCategory),
    rateAnalysis: getRateAnalysis(estimate.workCategory),
    costBreakup: getCostBreakup(estimate),
    revisionHistory: getRevisionHistory(estimate),
    technicalSpecs: getTechnicalSpecs(estimate),
  };
}
