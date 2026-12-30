import {
  Avatar,
  Badge,
  Button,
  Card,
  Choice,
  DataTable,
  Table,
  UiProvider,
  type Column,
} from '@najimu/ui/react';
import { useState } from 'react';

import { COLUMNS, stateOf, type Person } from '../../shared/people';
import type { ManyModule, PeopleProps } from '../../shared/screens';

export const Provider: ManyModule['Provider'] = ({ children }) => (
  <UiProvider>{children}</UiProvider>
);

const State = ({ person }: { person: Person }) => (
  <Badge tone={person.isActive ? 'success' : 'neutral'}>{stateOf(person)}</Badge>
);

export const Cards = ({ people }: PeopleProps) =>
  people.map((person) => (
    <div key={person.id} data-card>
      <Card title={person.name}>
        <Avatar name={person.name} />
        <State person={person} />
        <Choice type="checkbox">Follow</Choice>
        <Button>Open</Button>
      </Card>
    </div>
  ));

export const PeopleTable = ({ people }: PeopleProps) => (
  <Table label="People">
    <thead>
      <tr>
        {COLUMNS.map((title) => (
          <th key={title} scope="col">
            {title}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {people.map((person) => (
        <tr key={person.id}>
          <th scope="row">{person.name}</th>
          <td>{person.email}</td>
          <td>{person.role}</td>
          <td>
            <State person={person} />
          </td>
          <td>{person.amount}</td>
          <td>
            <Button>Edit</Button>
          </td>
        </tr>
      ))}
    </tbody>
  </Table>
);

const DATA_COLUMNS: Column<Person>[] = [
  { id: 'name', title: 'Name', cell: ({ name }) => name },
  { id: 'email', title: 'Email', cell: ({ email }) => email },
  { id: 'role', title: 'Role', cell: ({ role }) => role },
  { id: 'state', title: 'State', cell: (person) => <State person={person} /> },
  {
    id: 'amount',
    title: 'Amount',
    sortable: true,
    value: ({ amount }) => amount,
    cell: ({ amount }) => amount,
  },
  { id: 'edit', title: 'Edit', cell: () => <Button>Edit</Button> },
];

function PeopleData({ people }: PeopleProps) {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <DataTable
      label="People"
      columns={DATA_COLUMNS}
      rows={people}
      selected={selected}
      onSelect={setSelected}
      selectLabel={({ name }) => `Choose ${name}`}
    />
  );
}

export const dataTables: ManyModule['dataTables'] = { DataTable: PeopleData };
