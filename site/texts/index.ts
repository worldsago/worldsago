import type { Lang } from '@/i18n/languages';
import { texts as en } from './en';
import { texts as es } from './es';
import { texts as pl, type SiteTexts } from './pl';

export const SITE_TEXTS: Record<Lang, SiteTexts> = { pl, en, es };
