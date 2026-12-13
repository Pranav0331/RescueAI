import type {
  EmergencyAnalysisInput,
  EmergencyAnalysisResult,
  EmergencyCategory,
  IncidentReportItem,
  RecommendedResourceItem,
  SupportedLanguage,
  UrgencyLevel,
} from '../types/emergency';

export const EMERGENCY_CATEGORIES: readonly EmergencyCategory[] = [
  'Road Accident',
  'Flood',
  'Medical Emergency',
  'Missing Person',
  'Food Shortage',
  'Public Safety',
];

interface DemoScenarioTemplate {
  category: EmergencyCategory;
  urgency: UrgencyLevel;
  keywords: string[];
  summaryEn: string;
  summaryHi: string;
  risksEn: string[];
  risksHi: string[];
  actionsEn: string[];
  actionsHi: string[];
  resources: RecommendedResourceItem[];
}

const SCENARIO_TEMPLATES: Record<EmergencyCategory, DemoScenarioTemplate> = {
  'Road Accident': {
    category: 'Road Accident',
    urgency: 'Critical',
    keywords: ['crash', 'accident', 'collision', 'highway', 'vehicle', 'car', 'bike', 'truck', 'traffic'],
    summaryEn:
      'Multi-vehicle or roadside collision reported with potential trauma, roadway obstruction, and secondary traffic hazard.',
    summaryHi:
      'सड़क दुर्घटना की सूचना प्राप्त हुई है, जिसमें चोट, यातायात अवरोध और द्वितीयक जोखिम की संभावना है।',
    risksEn: [
      'Secondary collisions from oncoming traffic if the lane is unmarked or poorly lit.',
      'Fuel leakage or vehicle fire risk around damaged engines.',
      'Worsening spinal or internal injuries if injured individuals are moved without stabilization.',
    ],
    risksHi: [
      'यदि सड़क पर चेतावनी चिह्न न हों तो आने वाले वाहनों से दूसरी टक्कर का खतरा।',
      'क्षतिग्रस्त वाहन से ईंधन रिसाव या आग लगने की आशंका।',
      'बिना स्थिर किए घायल व्यक्ति को हिलाने से रीढ़ या आंतरिक चोट बढ़ सकती है।',
    ],
    actionsEn: [
      'Contact official local emergency medical and traffic police dispatch immediately.',
      'Move to a safe roadside barrier away from active lanes and turn on hazard lights if safe.',
      'Avoid moving unresponsive or injured people unless there is immediate fire or flood danger.',
      'Share exact kilometer marker, landmark, and visible injury count with arriving responders.',
    ],
    actionsHi: [
      'तुरंत स्थानीय आधिकारिक आपातकालीन चिकित्सा और ट्रैफिक पुलिस सेवा से संपर्क करें।',
      'सुरक्षित होने पर सक्रिय लेन से दूर किनारे पर रहें और हैज़र्ड लाइट चालू करें।',
      'आग या तत्काल खतरे के बिना घायल या बेहोश व्यक्ति को न हिलाएं।',
      'पहुंचने वाले बचावकर्मियों को सटीक स्थान, लैंडमार्क और घायलों की संख्या बताएं।',
    ],
    resources: [
      {
        id: 'res-ems',
        title: 'Local Emergency Medical & Ambulance Dispatch',
        category: 'Medical & Trauma Care',
        guidance: 'Coordinate trauma transport through official regional emergency dispatch.',
        integrationStatus: 'Pending Phase 3 Directory',
      },
      {
        id: 'res-highway',
        title: 'Traffic & Highway Patrol Unit',
        category: 'Road Safety & Clearance',
        guidance: 'Request lane control and crash site perimeter management.',
        integrationStatus: 'Pending Phase 3 Directory',
      },
    ],
  },
  Flood: {
    category: 'Flood',
    urgency: 'High',
    keywords: ['flood', 'water', 'rising', 'rain', 'submerged', 'river', 'drain', 'trapped'],
    summaryEn:
      'Rising water or localized flooding reported with potential access cutoffs, electrical hazards, and shelter needs.',
    summaryHi:
      'जलभराव या बाढ़ की स्थिति की सूचना है, जिससे मार्ग अवरोध, बिजली का खतरा और आश्रय की आवश्यकता हो सकती है।',
    risksEn: [
      'Fast-moving or waist-deep floodwater can sweep away pedestrians and vehicles.',
      'Submerged electrical lines, transformers, or outlets pose electrocution hazards.',
      'Contaminated standing water increases acute sanitation and waterborne illness risk.',
    ],
    risksHi: [
      'तेज बहाव या गहरे पानी में पैदल यात्री और वाहन फंस सकते हैं।',
      'पानी में डूबे बिजली के तार या उपकरण करंट का गंभीर खतरा पैदा कर सकते हैं।',
      'दूषित पानी से संक्रमण और जलजनित बीमारियों का जोखिम बढ़ता है।',
    ],
    actionsEn: [
      'Move to higher ground or upper floors immediately and avoid walking or driving through floodwater.',
      'Shut off main electrical breakers if water approaches indoor wiring and it is safe to do so.',
      'Contact official municipal disaster response or local rescue authorities with headcount and floor level.',
      'Conserve mobile battery and keep essential medications and drinking water accessible.',
    ],
    actionsHi: [
      'तुरंत ऊंचे स्थान या ऊपरी मंजिल पर जाएं और बहते पानी में चलने या वाहन चलाने से बचें।',
      'सुरक्षित होने पर मुख्य बिजली स्विच बंद करें यदि पानी वायरिंग के पास पहुंच रहा है।',
      'आधिकारिक नगर आपदा नियंत्रण या बचाव दल को लोगों की संख्या और मंजिल की जानकारी दें।',
      'मोबाइल बैटरी बचाएं और जरूरी दवाइयां तथा पीने का साफ पानी साथ रखें।',
    ],
    resources: [
      {
        id: 'res-flood-ctrl',
        title: 'Municipal Disaster & Flood Control Room',
        category: 'Flood & Evacuation',
        guidance: 'Report stranded households, water levels, and road closures to local authorities.',
        integrationStatus: 'Pending Phase 3 Directory',
      },
      {
        id: 'res-shelter',
        title: 'Regional Emergency Relief Shelter Network',
        category: 'Temporary Shelter',
        guidance: 'Live shelter capacity and verified locations will connect in Phase 3.',
        integrationStatus: 'Pending Phase 3 Directory',
      },
    ],
  },
  'Medical Emergency': {
    category: 'Medical Emergency',
    urgency: 'Critical',
    keywords: ['bleeding', 'unconscious', 'breathing', 'chest', 'heart', 'seizure', 'burn', 'medical', 'ambulance'],
    summaryEn:
      'Acute medical incident requiring rapid clinical triage, airway/bleeding assessment, and emergency transport.',
    summaryHi:
      'गंभीर चिकित्सीय आपात स्थिति की सूचना है, जिसमें त्वरित प्राथमिक मूल्यांकन और एम्बुलेंस सहायता आवश्यक है।',
    risksEn: [
      'Delayed clinical intervention can cause rapid deterioration in breathing or circulation.',
      'Uncontrolled bleeding or airway obstruction may become life-threatening within minutes.',
      'Administering food, water, or unprescribed medication to an altered patient may cause aspiration.',
    ],
    risksHi: [
      'चिकित्सीय सहायता में देरी से सांस या रक्त संचार की स्थिति तेजी से बिगड़ सकती है।',
      'अत्यधिक रक्तस्राव या श्वसन मार्ग में रुकावट कुछ ही मिनटों में घातक हो सकती है।',
      'अचेत या अर्ध-चेतन व्यक्ति को पानी या दवा देने से दम घुटने का खतरा रहता है।',
    ],
    actionsEn: [
      'Call official emergency medical services immediately and keep the line open for dispatcher instructions.',
      'Check responsiveness and breathing; apply firm direct pressure to visible external bleeding with clean cloth.',
      'Keep the person comfortable and do not give food or liquids if drowsy or unresponsive.',
      'Assign one person to meet the ambulance at the nearest accessible entrance.',
    ],
    actionsHi: [
      'तुरंत आधिकारिक आपातकालीन एम्बुलेंस सेवा को कॉल करें और डिस्पैचर के निर्देशों का पालन करें।',
      'सांस और चेतना की जांच करें; बाहरी रक्तस्राव पर साफ कपड़े से सीधा दबाव डालें।',
      'व्यक्ति को स्थिर रखें और सुस्त या बेहोश होने पर कुछ भी खाने-पीने को न दें।',
      'एम्बुलेंस को मुख्य प्रवेश द्वार से रास्ता दिखाने के लिए किसी एक व्यक्ति को तैनात करें।',
    ],
    resources: [
      {
        id: 'res-ambulance',
        title: 'Emergency Medical Services (EMS)',
        category: 'Pre-Hospital Care',
        guidance: 'Request priority ambulance dispatch via your regional emergency number.',
        integrationStatus: 'Pending Phase 3 Directory',
      },
      {
        id: 'res-hospital',
        title: 'Nearest Emergency Trauma Department',
        category: 'Hospital Care',
        guidance: 'Live facility routing and bed availability will be integrated in Phase 3.',
        integrationStatus: 'Pending Phase 3 Directory',
      },
    ],
  },
  'Missing Person': {
    category: 'Missing Person',
    urgency: 'High',
    keywords: ['missing', 'lost', 'child', 'elderly', 'disappeared', 'last seen', 'wandered'],
    summaryEn:
      'Missing individual report requiring immediate local search coordination, timeline verification, and law enforcement intake.',
    summaryHi:
      'लापता व्यक्ति की सूचना प्राप्त हुई है, जिसके लिए त्वरित खोज समन्वय, समय-रेखा पुष्टि और पुलिस सहायता आवश्यक है।',
    risksEn: [
      'Vulnerability increases rapidly for children, elderly individuals, or persons with medical conditions.',
      'Critical early search window closes if last-seen timestamps and directions are not preserved.',
      'Unverified public sharing of home addresses or sensitive identifiers can create privacy risks.',
    ],
    risksHi: [
      'बच्चों, बुजुर्गों या बीमार व्यक्तियों के लिए समय बीतने के साथ जोखिम तेजी से बढ़ता है।',
      'अंतिम बार देखे जाने का समय और दिशा स्पष्ट न होने पर खोज में देरी हो सकती है।',
      'निजी पते या संवेदनशील पहचान विवरण सार्वजनिक करने से सुरक्षा जोखिम हो सकता है।',
    ],
    actionsEn: [
      'Notify local police immediately with last-seen time, clothing description, and nearby landmarks.',
      'Check immediate surroundings, transit stops, and neighboring safe public venues.',
      'Gather a clear recent photograph and note any urgent medical needs for responders.',
      'Avoid sharing private family phone numbers or home addresses publicly without verification.',
    ],
    actionsHi: [
      'अंतिम बार देखे जाने के समय, कपड़ों के विवरण और स्थान के साथ तुरंत स्थानीय पुलिस को सूचित करें।',
      'आस-पास के क्षेत्र, परिवहन स्टॉप और नजदीकी सुरक्षित सार्वजनिक स्थानों की जांच करें।',
      'बचावकर्मियों के लिए हाल की स्पष्ट फोटो और किसी भी आवश्यक चिकित्सीय जानकारी को तैयार रखें।',
      'बिना पुष्टि के निजी फोन नंबर या घर का पता सार्वजनिक रूप से साझा करने से बचें।',
    ],
    resources: [
      {
        id: 'res-police-missing',
        title: 'Local Police Missing Persons Desk',
        category: 'Law Enforcement & Search',
        guidance: 'File an immediate official missing person alert with local police.',
        integrationStatus: 'Pending Phase 3 Directory',
      },
      {
        id: 'res-transit-help',
        title: 'Transit & Public Facility Security',
        category: 'Public Coordination',
        guidance: 'Alert nearby station or venue security personnel to review entry logs.',
        integrationStatus: 'Pending Phase 3 Directory',
      },
    ],
  },
  'Food Shortage': {
    category: 'Food Shortage',
    urgency: 'Medium',
    keywords: ['food', 'ration', 'hungry', 'starving', 'water', 'supplies', 'shortage', 'shelter'],
    summaryEn:
      'Acute food or clean water supply shortage reported affecting household or community sustenance.',
    summaryHi:
      'भोजन या स्वच्छ पेयजल की कमी की सूचना प्राप्त हुई है, जिससे प्रभावित परिवारों या समुदाय को सहायता की आवश्यकता है।',
    risksEn: [
      'Dehydration and infant/elderly nutritional vulnerability escalate if access remains blocked.',
      'Unsafe alternative water sources can trigger acute gastrointestinal illness.',
      'Unclear headcount and dietary constraints slow down relief allocation.',
    ],
    risksHi: [
      'पहुंच बाधित रहने पर निर्जलीकरण तथा बच्चों व बुजुर्गों में कमजोरी तेजी से बढ़ सकती है।',
      'असुरक्षित पानी के उपयोग से पेट संबंधी गंभीर संक्रमण का खतरा रहता है।',
      'सही संख्या और विशेष जरूरतों की जानकारी न होने पर राहत वितरण में देरी होती है।',
    ],
    actionsEn: [
      'Report household or group size, including infants, elderly, or medically vulnerable individuals.',
      'Contact local municipal relief desks or community ration distribution coordinators.',
      'Boil or treat uncertain drinking water when safe fuel/utilities are available.',
      'Specify road accessibility so supply vehicles can reach the drop-off zone safely.',
    ],
    actionsHi: [
      'प्रभावित लोगों की कुल संख्या बताएं, विशेषकर शिशु, बुजुर्ग या बीमार सदस्य।',
      'स्थानीय नगर राहत केंद्र या सामुदायिक राशन समन्वयकों से संपर्क करें।',
      'संभव होने पर संदिग्ध पेयजल को उबालकर या सुरक्षित विधि से शुद्ध करके उपयोग करें।',
      'आपूर्ति वाहन के सुरक्षित पहुंचने के लिए मार्ग की स्थिति स्पष्ट करें।',
    ],
    resources: [
      {
        id: 'res-civil-supply',
        title: 'Municipal Relief & Civil Supplies Office',
        category: 'Food & Water Relief',
        guidance: 'Coordinate emergency ration packets and potable water distribution.',
        integrationStatus: 'Pending Phase 3 Directory',
      },
      {
        id: 'res-relief-hub',
        title: 'Verified Community Relief Directory',
        category: 'NGO & Community Support',
        guidance: 'Verified local relief partner matching awaits Phase 3 backend integration.',
        integrationStatus: 'Pending Phase 3 Directory',
      },
    ],
  },
  'Public Safety': {
    category: 'Public Safety',
    urgency: 'High',
    keywords: ['fire', 'smoke', 'gas', 'wire', 'collapsed', 'violence', 'unsafe', 'hazard', 'spark'],
    summaryEn:
      'Public safety hazard reported involving infrastructure, fire/utility threat, or community security concern.',
    summaryHi:
      'सार्वजनिक सुरक्षा से जुड़ा खतरा (जैसे आग, गैस, बिजली या संरचनात्मक जोखिम) सूचित किया गया है।',
    risksEn: [
      'Rapid escalation from gas leaks, downed power lines, or structural instability.',
      'Bystander crowding can impede emergency vehicle access and increase exposure.',
      'Smoke inhalation or toxic fumes pose immediate respiratory hazards.',
    ],
    risksHi: [
      'गैस रिसाव, टूटे बिजली के तार या कमजोर संरचना से स्थिति तेजी से बिगड़ सकती है।',
      'भीड़ जमा होने से आपातकालीन वाहनों का मार्ग बाधित हो सकता है।',
      'धुएं या जहरीली गैस से सांस लेने में तत्काल खतरा उत्पन्न हो सकता है।',
    ],
    actionsEn: [
      'Evacuate the immediate hazard perimeter and keep bystanders at a safe upwind distance.',
      'Contact fire, utility, or police emergency dispatch depending on the visible hazard.',
      'Do not touch downed wires, open flames, or damaged gas valves.',
      'Keep access roads clear for arriving response units.',
    ],
    actionsHi: [
      'तुरंत खतरे के क्षेत्र से बाहर निकलें और अन्य लोगों को सुरक्षित दूरी पर रखें।',
      'खतरे के प्रकार के अनुसार अग्निशमन, बिजली/गैस विभाग या पुलिस को तुरंत सूचित करें।',
      'टूटे तारों, खुली आग या क्षतिग्रस्त गैस वाल्व को न छुएं।',
      'आपातकालीन वाहनों के आने के लिए मुख्य मार्ग खाली रखें।',
    ],
    resources: [
      {
        id: 'res-fire-safety',
        title: 'Fire, Utility & Public Safety Dispatch',
        category: 'Hazard Containment',
        guidance: 'Alert official fire/rescue or municipal utility emergency teams.',
        integrationStatus: 'Pending Phase 3 Directory',
      },
      {
        id: 'res-police-safety',
        title: 'Local Law Enforcement Perimeter Support',
        category: 'Public Safety',
        guidance: 'Request area cordoning and crowd safety assistance.',
        integrationStatus: 'Pending Phase 3 Directory',
      },
    ],
  },
};

export const DEMO_INPUT_PRESETS: Record<
  EmergencyCategory,
  { label: string; description: string; location: string }
> = {
  'Road Accident': {
    label: 'Highway Collision (Demo)',
    description:
      'Two-vehicle collision near the eastbound flyover exit. Traffic is backing up rapidly, one car is smoking slightly, and at least one occupant appears disoriented.',
    location: 'Eastbound Ring Road Flyover Exit (Demo Location)',
  },
  Flood: {
    label: 'Rising Floodwater (Demo)',
    description:
      'Heavy rain has caused knee-deep water to enter ground-floor homes along the canal lane. Power lines are sparking near the corner pole and elderly residents need safe relocation.',
    location: 'Canal Lane Block B (Demo Location)',
  },
  'Medical Emergency': {
    label: 'Sudden Collapse (Demo)',
    description:
      'An adult collapsed suddenly at a community transit stop, experiencing shortness of breath and chest discomfort. Bystanders are present and seeking immediate ambulance routing.',
    location: 'Central Transit Platform 2 (Demo Location)',
  },
  'Missing Person': {
    label: 'Missing Child Alert (Demo)',
    description:
      'An 8-year-old child wearing a blue jacket and carrying a red backpack was last seen near the north market gate about 25 minutes ago.',
    location: 'North Market Gate (Demo Location)',
  },
  'Food Shortage': {
    label: 'Isolated Relief Need (Demo)',
    description:
      'Road blockage after landslides has left approximately 14 households without clean drinking water or dry rations for two days.',
    location: 'Hillside Ward 4 Access Point (Demo Location)',
  },
  'Public Safety': {
    label: 'Gas Leak Odor (Demo)',
    description:
      'Strong smell of leaking gas and hissing sound reported near a commercial kitchen alley. Pedestrians are being advised to move back.',
    location: 'Market Street Service Alley (Demo Location)',
  },
};

function inferCategory(input: EmergencyAnalysisInput): EmergencyCategory {
  if (input.categoryHint) {
    return input.categoryHint;
  }

  const haystack = `${input.description} ${input.location}`.toLowerCase();
  for (const category of EMERGENCY_CATEGORIES) {
    const template = SCENARIO_TEMPLATES[category];
    if (template.keywords.some((keyword) => haystack.includes(keyword))) {
      return category;
    }
  }

  return 'Public Safety';
}

function buildUncertaintyWarnings(
  input: EmergencyAnalysisInput,
  language: SupportedLanguage,
): string[] {
  const warnings: string[] = [];

  if (language === 'hi') {
    warnings.push(
      'डेमो पूर्वावलोकन: यह विश्लेषण चरण 2 के प्रदर्शन नियमों पर आधारित है; लाइव Gemini AI विश्लेषण चरण 3 में जोड़ा जाएगा।',
    );
    if (!input.location.trim()) {
      warnings.push('सटीक स्थान प्रदान नहीं किया गया है — उत्तरदाताओं को सटीक लैंडमार्क या निर्देशांक चाहिए होंगे।');
    }
    if (input.images.length === 0) {
      warnings.push('कोई दृश्य फोटो संलग्न नहीं है — घटना की गंभीरता केवल पाठ/ऑडियो विवरण पर आधारित है।');
    }
    if (!input.description.trim() && input.voiceRecording) {
      warnings.push('ऑडियो ट्रांसक्रिप्शन चरण 3 में Gemini मल्टीमॉडल एकीकरण के बाद सक्रिय होगा।');
    }
    return warnings;
  }

  warnings.push(
    'Phase 2 Demonstration Output: Generated via deterministic demo templates. Live Gemini multimodal analysis will be connected in Phase 3.',
  );

  if (!input.location.trim()) {
    warnings.push(
      'Exact incident location was not provided — responders will need a verified street address, landmark, or GPS coordinates.',
    );
  }
  if (input.images.length === 0) {
    warnings.push(
      'No visual evidence attached — hazard severity and scene access cannot be visually corroborated yet.',
    );
  }
  if (input.voiceRecording && !input.description.trim()) {
    warnings.push(
      'Voice audio was captured locally, but automatic speech transcription requires Phase 3 Gemini multimodal processing.',
    );
  }
  if (input.description.trim().length > 0 && input.description.trim().length < 50) {
    warnings.push(
      'Brief incident description — affected headcount, visible injuries, and access blockages remain unconfirmed.',
    );
  }

  return warnings;
}

/**
 * Generates a structured demonstration emergency analysis while Gemini API integration
 * is pending in Phase 3. Never makes external AI calls or presents demo output as real AI.
 */
export async function runDemoEmergencyAnalysis(
  input: EmergencyAnalysisInput,
): Promise<EmergencyAnalysisResult> {
  await new Promise((resolve) => setTimeout(resolve, 650));

  const category = inferCategory(input);
  const template = SCENARIO_TEMPLATES[category];
  const isHindi = input.language === 'hi';

  const trimmedDescription = input.description.trim();
  const contextSnippet = trimmedDescription
    ? isHindi
      ? ` उपयोगकर्ता विवरण: "${trimmedDescription.slice(0, 180)}${trimmedDescription.length > 180 ? '...' : ''}"`
      : ` Reported input: "${trimmedDescription.slice(0, 180)}${trimmedDescription.length > 180 ? '...' : ''}"`
    : '';

  return {
    id: `demo-${Date.now().toString(36)}`,
    isDemo: true,
    createdAt: new Date().toISOString(),
    language: input.language,
    classification: template.category,
    urgency: template.urgency,
    locationProvided: input.location.trim() || null,
    modalitiesUsed: {
      hasText: trimmedDescription.length > 0,
      imageCount: input.images.length,
      hasAudio: input.voiceRecording !== null,
    },
    situationSummary: `${isHindi ? template.summaryHi : template.summaryEn}${contextSnippet}`,
    potentialRisks: isHindi ? template.risksHi : template.risksEn,
    actionPlan: isHindi ? template.actionsHi : template.actionsEn,
    uncertaintyWarnings: buildUncertaintyWarnings(input, input.language),
    recommendedResources: template.resources,
  };
}

export function getInitialDemoReports(): IncidentReportItem[] {
  const floodTemplate = SCENARIO_TEMPLATES.Flood;
  const medicalTemplate = SCENARIO_TEMPLATES['Medical Emergency'];

  return [
    {
      id: 'sample-flood-01',
      title: 'Sample Demonstration: Localized Floodwater Alert',
      source: 'demo-sample',
      result: {
        id: 'sample-flood-01',
        isDemo: true,
        createdAt: '2026-12-13T03:30:00.000Z',
        language: 'en',
        classification: floodTemplate.category,
        urgency: floodTemplate.urgency,
        locationProvided: 'Low-lying Underpass Sector (Sample)',
        modalitiesUsed: {
          hasText: true,
          imageCount: 0,
          hasAudio: false,
        },
        situationSummary: floodTemplate.summaryEn,
        potentialRisks: floodTemplate.risksEn,
        actionPlan: floodTemplate.actionsEn,
        uncertaintyWarnings: [
          'Sample Demonstration Report: Provided to preview report formatting before Phase 3 database and Gemini integration.',
          'Water depth measurements and evacuation headcount are unconfirmed.',
        ],
        recommendedResources: floodTemplate.resources,
      },
    },
    {
      id: 'sample-medical-02',
      title: 'Sample Demonstration: Acute Medical Triage Brief',
      source: 'demo-sample',
      result: {
        id: 'sample-medical-02',
        isDemo: true,
        createdAt: '2026-12-13T02:45:00.000Z',
        language: 'en',
        classification: medicalTemplate.category,
        urgency: medicalTemplate.urgency,
        locationProvided: 'Community Transit Concourse (Sample)',
        modalitiesUsed: {
          hasText: true,
          imageCount: 0,
          hasAudio: false,
        },
        situationSummary: medicalTemplate.summaryEn,
        potentialRisks: medicalTemplate.risksEn,
        actionPlan: medicalTemplate.actionsEn,
        uncertaintyWarnings: [
          'Sample Demonstration Report: Provided to preview report export and sharing workflows.',
          'Patient vital signs and medical history are unavailable.',
        ],
        recommendedResources: medicalTemplate.resources,
      },
    },
  ];
}
