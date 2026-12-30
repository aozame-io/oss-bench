/** Shows many cards or rows, and changes them when `measure/many.ts` says so through `globalThis.bench` */
import {
  useLayoutEffect,
  useState,
  type ComponentType,
  type Dispatch,
  type SetStateAction,
} from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

import { Cards, dataTables, PeopleTable, Provider } from '#many';

import { peopleOf, type Person } from '../shared/people';
import type { PeopleProps } from '../shared/screens';

const PARTS: Record<string, ComponentType<PeopleProps>> = { Cards, PeopleTable, ...dataTables };
type Shown = { part: string; people: Person[] };
const CHANGED_ROW = 5;

/** The way into the page from outside of React */
const page: { set: Dispatch<SetStateAction<Shown | null>> } = { set: () => undefined };
let changes = 0;

function Page() {
  const [shown, setShown] = useState<Shown | null>(null);
  // A layout effect, so that it is there as soon as the page is
  useLayoutEffect(() => {
    page.set = setShown;
  }, []);
  if (shown === null) return null;
  const Part = PARTS[shown.part];
  if (Part === undefined) throw new Error(`no ${shown.part}`);
  return <Part people={shown.people} />;
}

const update = (by: (people: Person[]) => Person[]): void =>
  flushSync(() => page.set((shown) => shown && { ...shown, people: by(shown.people) }));

/** The first row with a person. Ant Design has a hidden one before it, which only measures */
const firstRow = (): Element | null =>
  document.querySelector(
    'tbody tr:not([aria-hidden="true"]), .ant-table-tbody-virtual .ant-table-row',
  );
const says = (text: string): boolean => document.body.textContent.includes(text);

function click(target: HTMLElement | null | undefined): void {
  if (!target) throw new Error('nothing to click');
  flushSync(() => target.click());
}

const bench = {
  show(part: string, count: number): void {
    flushSync(() => page.set(() => ({ part, people: peopleOf(count) })));
  },
  change(): void {
    changes += 1;
    update((people) =>
      people.map((person, i) =>
        i === CHANGED_ROW ? { ...person, name: `Changed ${String(changes)}` } : person,
      ),
    );
  },
  reverse(): void {
    update((people) => people.toReversed());
  },
  sort(): void {
    const head = [...document.querySelectorAll('th')].find(
      ({ textContent }) => textContent.trim() === 'Amount',
    );
    click(head?.querySelector('button') ?? head);
  },
  select(): void {
    click(firstRow()?.querySelector<HTMLElement>('input[type=checkbox]'));
  },
  /** What must be true after each step. A step that did nothing would look very fast */
  check: {
    show: (count: number): boolean => says(peopleOf(count)[0]?.name ?? '-'),
    all: (count: number): boolean => says(peopleOf(count).at(-1)?.name ?? '-'),
    change: (): boolean => says(`Changed ${String(changes)}`),
    reverse: (count: number): boolean =>
      (firstRow()?.textContent ?? '').includes(peopleOf(count).at(-1)?.name ?? '-'),
    sort: (count: number): boolean => {
      const [least] = peopleOf(count).toSorted((a, b) => a.amount - b.amount);
      return (firstRow()?.textContent ?? '').includes(least?.name ?? '-');
    },
    select: (): boolean =>
      firstRow()?.querySelector<HTMLInputElement>('input[type=checkbox]')?.checked === true,
  },
};
export type Bench = typeof bench;

Object.assign(globalThis, { bench });
const root = document.querySelector('#root');
if (root)
  createRoot(root).render(
    <Provider>
      <Page />
    </Provider>,
  );
