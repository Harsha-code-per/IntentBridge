/**
 * Where each step comes from. Every step cites one of these public references, and the UI links
 * it, so a user (or a doctor) can check the advice.
 */

/** Ids steps may cite. */
export type SourceId =
  'ircs' | 'aha' | 'stroke' | 'who-snake' | 'who-burns' | 'ndma-heat' | 'ndma-flood' | 'who-road';

/** Name and URL per source. */
export const SOURCES: Readonly<Record<SourceId, { name: string; url: string }>> = {
  ircs: {
    name: 'Indian First Aid Manual (Indian Red Cross)',
    url: 'https://www.indianredcross.org/program/firstaid/',
  },
  aha: {
    name: 'American Heart Association: CPR',
    url: 'https://cpr.heart.org/en/resources/what-is-cpr',
  },
  stroke: {
    name: 'American Stroke Association: F.A.S.T.',
    url: 'https://www.stroke.org/en/about-stroke/stroke-symptoms',
  },
  'who-snake': {
    name: 'WHO: Snakebite envenoming',
    url: 'https://www.who.int/news-room/fact-sheets/detail/snakebite-envenoming',
  },
  'who-burns': {
    name: 'WHO: Burns',
    url: 'https://www.who.int/news-room/fact-sheets/detail/burns',
  },
  'ndma-heat': { name: 'NDMA: Heat Wave', url: 'https://ndma.gov.in/node/127' },
  'ndma-flood': { name: 'NDMA: Floods', url: 'https://ndma.gov.in/node/142' },
  'who-road': {
    name: 'WHO: Road traffic injuries',
    url: 'https://www.who.int/news-room/fact-sheets/detail/road-traffic-injuries',
  },
};
