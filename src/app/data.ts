import servicesJson from '../data/services.json';
import { partners, type CaseType, type Lang } from '../store';
import type { Need } from '../routing';

type T = { am: string; en: string };
export interface Service {
  id: string;
  verified: boolean;
  demo: boolean;
  /** Real organization found in a public report (outside Addis Ababa); see `source`. */
  researched?: boolean;
  phone: string;
  categories: string[];
  /** 'all' for phone lines that cover the whole country. */
  city: string;
  area: string;
  name: T;
  desc: T;
  address?: T;
  free: boolean;
  hours: T;
  bring: T;
  /** How she can reach them: walk in, by phone, or only through a referral (shelters). */
  reach?: 'walkin' | 'phone' | 'referral';
  source?: string;
  partner?: string;
  distance_km?: number;
  assault72?: boolean;
  hide_address?: boolean;
  languages?: T;
}

export const services = servicesJson.services as unknown as Service[];
export const areas = servicesJson.areas;
export const cities = servicesJson.cities;
export const categories = servicesJson.categories;

export const serviceById = (id: string) => services.find((s) => s.id === id);
export const partnerName = (id: string, lang: Lang) => partners.find((p) => p.id === id)?.name[lang] ?? id;
export const partnerService = (id: string) => services.find((s) => s.partner === id);
export const areaName = (id: string, lang: Lang) => areas.find((a) => a.id === id)?.[lang] ?? id;

/** Routing input from her report draft. */
export const routeInput = (d: { types: CaseType[]; danger: boolean; under18: boolean; recent72: boolean | null; needs: Need[] }) => ({
  types: d.types,
  danger: d.danger,
  under18: d.under18,
  recent72: d.recent72 === true,
  needs: d.needs,
});
