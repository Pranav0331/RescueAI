import type { EmergencyCategory } from '../types/emergency';

export const SELECTABLE_CATEGORIES: readonly Exclude<EmergencyCategory, 'Unknown Emergency'>[] = [
  'Road Accident',
  'Flood',
  'Medical Emergency',
  'Missing Person',
  'Food Shortage',
  'Public Safety',
];

export const SAMPLE_SCENARIO_INPUTS: Record<
  Exclude<EmergencyCategory, 'Unknown Emergency'>,
  { description: string; location: string }
> = {
  'Road Accident': {
    description:
      'Two-vehicle collision near the eastbound flyover exit. Traffic is backing up rapidly, one car is smoking slightly, and one passenger appears dizzy and injured.',
    location: 'Eastbound Ring Road Flyover Exit',
  },
  Flood: {
    description:
      'Heavy rain has caused knee-deep water to enter ground-floor homes along Canal Lane. Power lines near the corner pole are sparking and elderly residents need safe evacuation.',
    location: 'Canal Lane Block B',
  },
  'Medical Emergency': {
    description:
      'An adult collapsed suddenly near Platform 2, experiencing shortness of breath and chest discomfort. Bystanders are requesting urgent medical response.',
    location: 'Central Transit Platform 2',
  },
  'Missing Person': {
    description:
      'An 8-year-old child wearing a blue jacket and carrying a red backpack was last seen near the north market gate about 25 minutes ago.',
    location: 'North Market Gate',
  },
  'Food Shortage': {
    description:
      'Road blockage after landslides has left approximately 14 households without clean drinking water or dry rations for two days.',
    location: 'Hillside Ward 4 Access Point',
  },
  'Public Safety': {
    description:
      'Strong smell of leaking gas and a hissing sound reported near a commercial kitchen service alley. Pedestrians are moving back.',
    location: 'Market Street Service Alley',
  },
};
