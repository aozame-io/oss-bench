/** The rows and cards that every library shows. The same on every run. */
export type Person = {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Member';
  isActive: boolean;
  amount: number;
};

const FIRST = ['Aoi', 'Ben', 'Chloe', 'Dev', 'Emma', 'Farid', 'Grace', 'Hiro'];
const LAST = ['Tanaka', 'Okafor', 'Martin', 'Patel', 'Silva', 'Haddad', 'Kim'];

export const peopleOf = (count: number): Person[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `p${String(i)}`,
    name: `${FIRST[i % FIRST.length] ?? ''} ${LAST[i % LAST.length] ?? ''} ${String(i)}`,
    email: `person${String(i)}@example.com`,
    role: i % 5 === 0 ? 'Admin' : 'Member',
    isActive: i % 3 !== 0,
    // Both numbers are prime: no two people have the same amount, and the order is not that of the rows
    amount: (i * 7919 + 5000) % 100_003,
  }));

export const COLUMNS = ['Name', 'Email', 'Role', 'State', 'Amount', ''] as const;
export const stateOf = ({ isActive }: Person): string => (isActive ? 'Active' : 'Away');
