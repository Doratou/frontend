import type { LucideIcon } from 'lucide-react';
import type { sectionIds } from './navigation';

export type SectionId = (typeof sectionIds)[keyof typeof sectionIds];

export interface FeatureCard {
  icon: LucideIcon;
  title: string;
  text: string;
}

export interface ShowcaseBlock {
  id: 'personal' | 'group';
  tabLabel: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  // Items shown on the start side (right in RTL) and the end side (left).
  startItems: readonly FeatureCard[];
  endItems: readonly FeatureCard[];
}

export type PlanTone = 'standard' | 'premium';

export interface PlanRow {
  label: string;
  // `true` renders a check, `false` renders a dash, strings render as text.
  value: boolean | string;
}

export interface Plan {
  id: PlanTone;
  name: string;
  price: string;
  caption: string;
  rows: readonly PlanRow[];
}

export interface FaqItem {
  question: string;
  answer: string;
  link?: { label: string; href: string };
}

export interface LegalSection {
  heading: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
}

export interface LegalDoc {
  title: string;
  pageTitle: string;
  description: string;
  updatedAt: string;
  lead: string;
  sections: readonly LegalSection[];
}

export interface FooterLink {
  label: string;
  sectionId?: SectionId;
  href?: string;
  to?: string;
}

export interface FooterGroup {
  title: string;
  links: readonly FooterLink[];
}
