import type {
  EmergencyCategory,
  ResourceCategory,
  VerifiedResource,
} from '../types/analyze.js';

/**
 * Curated, authoritative emergency resource directory for India.
 * Every entry is sourced strictly from official Government of India or statutory organization portals.
 * Never add unverified numbers, fabricated addresses, or placeholder contacts.
 */
export const VERIFIED_INDIA_RESOURCES: readonly VerifiedResource[] = [
  {
    id: 'in-erss-112',
    serviceName: 'Emergency Response Support System (ERSS — Single Emergency Number)',
    category: 'Police',
    emergencyCategories: [
      'Road Accident',
      'Flood',
      'Medical Emergency',
      'Missing Person',
      'Public Safety',
      'Unknown Emergency',
    ],
    coverageArea: 'Pan-India (36 States & Union Territories)',
    coverageScope: 'pan-india',
    contactNumber: '112',
    secondaryContact: '112 India Mobile App (SOS / SHOUT)',
    officialWebsite: 'https://112.gov.in/',
    sourceUrl: 'https://www.mha.gov.in/',
    verificationDate: '2026-12-13',
    availabilityNotes:
      '24x7 unified emergency dispatch connecting Police, Fire & Rescue, Health/Ambulance, and Disaster control rooms across 36 States/UTs.',
    limitations:
      'Call routing and dispatch speed depend on local state PSAP connectivity and cellular signal.',
  },
  {
    id: 'in-police-100',
    serviceName: 'Police Emergency Control Room',
    category: 'Police',
    emergencyCategories: ['Road Accident', 'Missing Person', 'Public Safety', 'Unknown Emergency'],
    coverageArea: 'Pan-India (State & UT Police Jurisdictions)',
    coverageScope: 'pan-india',
    contactNumber: '100',
    secondaryContact: '112 (Unified ERSS)',
    officialWebsite: 'https://112.gov.in/',
    sourceUrl: 'https://www.mha.gov.in/',
    verificationDate: '2026-12-13',
    availabilityNotes: '24x7 state/city police control room emergency line.',
    limitations:
      'Many states route 100 calls into the unified 112 ERSS control room; local station numbers vary by district.',
  },
  {
    id: 'in-nhai-1033',
    serviceName: 'National Highways Emergency Helpline (NHAI)',
    category: 'Ambulance & Medical',
    emergencyCategories: ['Road Accident', 'Medical Emergency', 'Public Safety'],
    coverageArea: 'Pan-India (NHAI National Highways)',
    coverageScope: 'highway',
    contactNumber: '1033',
    officialWebsite: 'https://nhai.gov.in/',
    sourceUrl: 'https://nhai.gov.in/',
    verificationDate: '2026-12-13',
    availabilityNotes:
      '24x7 assistance for crashes, ambulance dispatch, and breakdowns on National Highways.',
    limitations:
      'Applies specifically to National Highways; for city streets or state/rural roads, dial 112 or 108.',
  },
  {
    id: 'in-ems-108',
    serviceName: 'Emergency Medical & Ambulance Service (108 / 102)',
    category: 'Ambulance & Medical',
    emergencyCategories: ['Medical Emergency', 'Road Accident', 'Flood'],
    coverageArea: 'Pan-India (State National Health Mission EMS Networks)',
    coverageScope: 'pan-india',
    contactNumber: '108',
    secondaryContact: '102 (Patient / Maternal Transport)',
    officialWebsite: 'https://nhm.gov.in/',
    sourceUrl: 'https://nhm.gov.in/',
    verificationDate: '2026-12-13',
    availabilityNotes:
      'Toll-free emergency medical and trauma ambulance dispatch in participating States/UTs under NHM.',
    limitations:
      '108/102 operational models vary slightly by State; if unavailable in a region, dial 112 immediately.',
  },
  {
    id: 'in-fire-101',
    serviceName: 'Fire & Rescue Services',
    category: 'Fire & Rescue',
    emergencyCategories: ['Public Safety', 'Road Accident', 'Flood'],
    coverageArea: 'Pan-India (Municipal & State Fire Brigades)',
    coverageScope: 'pan-india',
    contactNumber: '101',
    secondaryContact: '112 (Unified ERSS)',
    officialWebsite: 'https://112.gov.in/',
    sourceUrl: 'https://www.mha.gov.in/',
    verificationDate: '2026-12-13',
    availabilityNotes: '24x7 fire containment, gas leak, and structural rescue dispatch.',
    limitations: 'Station proximity and specialized hazmat equipment vary by municipality.',
  },
  {
    id: 'in-ndma-1078',
    serviceName: 'National Disaster Management Authority (NDMA) & SACHET Control',
    category: 'Disaster Management',
    emergencyCategories: ['Flood', 'Public Safety', 'Food Shortage'],
    coverageArea: 'Pan-India (National HQ & State/District Control Rooms)',
    coverageScope: 'pan-india',
    contactNumber: '011-26701700',
    secondaryContact: '1078 / 1070 (State & District Disaster Helplines)',
    officialWebsite: 'https://ndma.gov.in/',
    sourceUrl: 'https://sachet.ndma.gov.in/',
    verificationDate: '2026-12-13',
    availabilityNotes:
      'National disaster coordination control room and SACHET geo-targeted early warning portal.',
    limitations:
      'Toll-free 1070 (State) and 1078 (District) availability depends on local SDMA/DDMA activation.',
  },
  {
    id: 'in-ndrf-hq',
    serviceName: 'National Disaster Response Force (NDRF) Control Room',
    category: 'Disaster Management',
    emergencyCategories: ['Flood', 'Public Safety'],
    coverageArea: 'Pan-India (NDRF Headquarters & Regional Battalions)',
    coverageScope: 'pan-india',
    contactNumber: '+91-9711077372',
    secondaryContact: '011-24363260',
    officialWebsite: 'https://ndrf.gov.in/',
    sourceUrl: 'https://ndrf.gov.in/',
    verificationDate: '2026-12-13',
    availabilityNotes: 'Specialized flood, collapse, and disaster rescue force control room.',
    limitations:
      'NDRF deploys for large-scale or specialized rescue; for immediate local emergencies dial 112 first.',
  },
  {
    id: 'in-women-181',
    serviceName: 'Women Helpline (181) & NCW 24x7 Support',
    category: 'Women & Child Assistance',
    emergencyCategories: ['Public Safety', 'Missing Person', 'Medical Emergency'],
    coverageArea: 'Pan-India (Ministry of Women & Child Development / NCW)',
    coverageScope: 'pan-india',
    contactNumber: '181',
    secondaryContact: '7827170170 (NCW 24x7 Helpline)',
    officialWebsite: 'https://wcd.gov.in/',
    sourceUrl: 'https://wcd.gov.in/',
    verificationDate: '2026-12-13',
    availabilityNotes:
      '24x7 emergency and crisis support for women in distress, integrated with ERSS 112.',
    limitations:
      '181 connects to state-run One Stop Centres/desks; for immediate physical danger also dial 112.',
  },
  {
    id: 'in-childline-1098',
    serviceName: 'Child Helpline (Childline India — MWCD)',
    category: 'Women & Child Assistance',
    emergencyCategories: ['Missing Person', 'Public Safety', 'Food Shortage'],
    coverageArea: 'Pan-India (Ministry of Women & Child Development)',
    coverageScope: 'pan-india',
    contactNumber: '1098',
    officialWebsite: 'https://wcd.gov.in/',
    sourceUrl: 'https://wcd.gov.in/',
    verificationDate: '2026-12-13',
    availabilityNotes: '24x7 toll-free emergency assistance for children in distress or missing.',
    limitations: 'Integrated with state child protection units and ERSS 112.',
  },
  {
    id: 'in-food-1967',
    serviceName: 'National Food Security & PDS Helpline (DFPD)',
    category: 'Food & Shelter Assistance',
    emergencyCategories: ['Food Shortage'],
    coverageArea: 'Pan-India (Department of Food & Public Distribution)',
    coverageScope: 'pan-india',
    contactNumber: '1967',
    secondaryContact: '14457 (Anna Sahayata IVRS)',
    officialWebsite: 'https://nfsa.gov.in/',
    sourceUrl: 'https://dfpd.gov.in/',
    verificationDate: '2026-12-13',
    availabilityNotes:
      'Official toll-free Public Distribution System (PDS) and food-assistance helpline.',
    limitations:
      'Supports ration/PDS assistance; emergency disaster relief camps are coordinated locally via State Disaster Control (1070) and district administration.',
  },
  {
    id: 'in-ircs-hq',
    serviceName: 'Indian Red Cross Society (IRCS) — National Headquarters',
    category: 'Official NGOs & Support',
    emergencyCategories: ['Flood', 'Medical Emergency', 'Food Shortage'],
    coverageArea: 'Pan-India (National HQ New Delhi & State/District Branches)',
    coverageScope: 'pan-india',
    contactNumber: '+91-11-23716441',
    officialWebsite: 'https://www.indianredcross.org/',
    sourceUrl: 'https://www.indianredcross.org/',
    verificationDate: '2026-12-13',
    availabilityNotes:
      'Statutory humanitarian organization supporting disaster relief, blood services, and shelter aid.',
    limitations:
      'Relief supplies and active response vary by local State/District Red Cross branch capacity; not an emergency dispatch line (call 112 for urgent rescue).',
  },
];

export function queryVerifiedResources(params: {
  category?: ResourceCategory;
  emergencyCategory?: EmergencyCategory;
  search?: string;
  location?: string;
}): VerifiedResource[] {
  const searchLower = params.search?.trim().toLowerCase() ?? '';
  const locationLower = params.location?.trim().toLowerCase() ?? '';

  const filtered = VERIFIED_INDIA_RESOURCES.filter((resource) => {
    if (params.category && resource.category !== params.category) {
      return false;
    }
    if (
      params.emergencyCategory &&
      !resource.emergencyCategories.includes(params.emergencyCategory)
    ) {
      return false;
    }
    if (searchLower) {
      const haystack = [
        resource.serviceName,
        resource.category,
        resource.coverageArea,
        resource.contactNumber,
        resource.secondaryContact ?? '',
        resource.availabilityNotes,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(searchLower)) {
        return false;
      }
    }
    return true;
  });

  // Prioritize highway helpline (1033) when location/search mentions highway/expressway
  const isHighwayContext =
    /highway|nh-|expressway|flyover|toll/i.test(locationLower) ||
    /highway|nh-|expressway/i.test(searchLower);

  return [...filtered].sort((a, b) => {
    if (a.id === 'in-erss-112') return -1;
    if (b.id === 'in-erss-112') return 1;
    if (isHighwayContext) {
      if (a.id === 'in-nhai-1033') return -1;
      if (b.id === 'in-nhai-1033') return 1;
    }
    return 0;
  });
}

export function matchResourcesForAnalysis(
  classification: EmergencyCategory,
  location?: string,
): VerifiedResource[] {
  const matched = queryVerifiedResources({
    emergencyCategory: classification,
    location,
  });
  return matched.slice(0, 5);
}
