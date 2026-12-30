import type { ComponentType, ReactNode } from 'react';

import type { Person } from './people';

export type PeopleProps = { people: Person[] };

/** What `libraries/<name>/kinds.tsx` exports */
export type KindsModule = {
  /** One screen with 12 kinds of components, inside the provider that the library asks for */
  Kinds: ComponentType;
};

/** What `libraries/<name>/many.tsx` exports */
export type ManyModule = {
  Provider: ComponentType<{ children: ReactNode }>;
  /** A card for each person, with an avatar, a badge, a checkbox and a button */
  Cards: ComponentType<PeopleProps>;
  /** A row for each person, drawn with the plain table of the library */
  PeopleTable: ComponentType<PeopleProps>;
  /** Tables that sort and choose rows by themselves. Empty for a library without one */
  dataTables: Record<string, ComponentType<PeopleProps>>;
};
