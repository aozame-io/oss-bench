import './styles';
import '@mantine/core/styles/Table.css';
import { Avatar, Badge, Button, Card, Checkbox, MantineProvider, Table } from '@mantine/core';

import { COLUMNS, stateOf, type Person } from '../../shared/people';
import type { ManyModule, PeopleProps } from '../../shared/screens';

export const Provider: ManyModule['Provider'] = ({ children }) => (
  <MantineProvider>{children}</MantineProvider>
);

const State = ({ person }: { person: Person }) => (
  <Badge color={person.isActive ? 'green' : 'gray'}>{stateOf(person)}</Badge>
);

export const Cards = ({ people }: PeopleProps) =>
  people.map((person) => (
    <div key={person.id} data-card>
      <Card withBorder>
        <h2>{person.name}</h2>
        <Avatar name={person.name} />
        <State person={person} />
        <Checkbox label="Follow" />
        <Button>Open</Button>
      </Card>
    </div>
  ));

export const PeopleTable = ({ people }: PeopleProps) => (
  <Table>
    <Table.Thead>
      <Table.Tr>
        {COLUMNS.map((title) => (
          <Table.Th key={title}>{title}</Table.Th>
        ))}
      </Table.Tr>
    </Table.Thead>
    <Table.Tbody>
      {people.map((person) => (
        <Table.Tr key={person.id}>
          <Table.Th scope="row">{person.name}</Table.Th>
          <Table.Td>{person.email}</Table.Td>
          <Table.Td>{person.role}</Table.Td>
          <Table.Td>
            <State person={person} />
          </Table.Td>
          <Table.Td>{person.amount}</Table.Td>
          <Table.Td>
            <Button>Edit</Button>
          </Table.Td>
        </Table.Tr>
      ))}
    </Table.Tbody>
  </Table>
);

export const dataTables: ManyModule['dataTables'] = {};
