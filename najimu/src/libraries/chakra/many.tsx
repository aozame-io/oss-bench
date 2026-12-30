import {
  Avatar,
  Badge,
  Button,
  Card,
  ChakraProvider,
  Checkbox,
  createSystem,
  defaultBaseConfig,
  Table,
} from '@chakra-ui/react';
import {
  avatarSlotRecipe,
  badgeRecipe,
  buttonRecipe,
  cardSlotRecipe,
  checkboxSlotRecipe,
  checkmarkRecipe,
  spinnerRecipe,
  tableSlotRecipe,
} from '@chakra-ui/react/theme';

import { COLUMNS, stateOf, type Person } from '../../shared/people';
import type { ManyModule, PeopleProps } from '../../shared/screens';
import { PAGE, THEME } from './theme';

const system = createSystem(defaultBaseConfig, {
  ...PAGE,
  theme: {
    ...THEME,
    recipes: {
      button: buttonRecipe,
      spinner: spinnerRecipe,
      badge: badgeRecipe,
      checkmark: checkmarkRecipe,
    },
    slotRecipes: {
      checkbox: checkboxSlotRecipe,
      card: cardSlotRecipe,
      avatar: avatarSlotRecipe,
      table: tableSlotRecipe,
    },
  },
});

export const Provider: ManyModule['Provider'] = ({ children }) => (
  <ChakraProvider value={system}>{children}</ChakraProvider>
);

const State = ({ person }: { person: Person }) => (
  <Badge colorPalette={person.isActive ? 'green' : 'gray'}>{stateOf(person)}</Badge>
);

export const Cards = ({ people }: PeopleProps) =>
  people.map((person) => (
    <div key={person.id} data-card>
      <Card.Root>
        <Card.Header>
          <Card.Title>{person.name}</Card.Title>
        </Card.Header>
        <Card.Body>
          <Avatar.Root>
            <Avatar.Fallback name={person.name} />
          </Avatar.Root>
          <State person={person} />
          <Checkbox.Root>
            <Checkbox.HiddenInput />
            <Checkbox.Control />
            <Checkbox.Label>Follow</Checkbox.Label>
          </Checkbox.Root>
          <Button>Open</Button>
        </Card.Body>
      </Card.Root>
    </div>
  ));

export const PeopleTable = ({ people }: PeopleProps) => (
  <Table.Root>
    <Table.Header>
      <Table.Row>
        {COLUMNS.map((title) => (
          <Table.ColumnHeader key={title}>{title}</Table.ColumnHeader>
        ))}
      </Table.Row>
    </Table.Header>
    <Table.Body>
      {people.map((person) => (
        <Table.Row key={person.id}>
          <Table.Cell>{person.name}</Table.Cell>
          <Table.Cell>{person.email}</Table.Cell>
          <Table.Cell>{person.role}</Table.Cell>
          <Table.Cell>
            <State person={person} />
          </Table.Cell>
          <Table.Cell>{person.amount}</Table.Cell>
          <Table.Cell>
            <Button>Edit</Button>
          </Table.Cell>
        </Table.Row>
      ))}
    </Table.Body>
  </Table.Root>
);

export const dataTables: ManyModule['dataTables'] = {};
