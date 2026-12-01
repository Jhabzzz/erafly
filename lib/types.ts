export type Scope = 'this spot' | 'nearby' | 'region';

export interface ImageRef {
  url: string;
  page: string;
  credit: string | null;
  license: string | null;
}

export interface HistEvent {
  qid: string;
  title: string;
  desc: string;
  what: string;
  date: string;
  year: number;
  key: number;
  precision: number;
  km: number;
  scope: Scope;
  wikidata: string;
  wikipedia: string | null;
  sitelinks: number;
  heritage: boolean;
  classes: string[];
  score: number;
  img: ImageRef | null;
}

export interface Revision { id: number; url: string; title: string; timestamp: string }

export interface Place {
  name: string;
  where: string;
  country: string | null;
  countryCode: string | null;
  title: string | null;
  water: boolean;
}

export interface Summary {
  title: string;
  extract: string;
  url: string;
  image: string | null;
}

export interface NearbyPlace { title: string; desc: string; thumb: string; lat: number; lon: number; km: number }

export interface CultureItem { tab: string; title: string; text: string; img: string | null; url: string; src: string }
