import {
  Avatar,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';

import { COLUMNS, stateOf, type Person } from '../../shared/people';
import type { ManyModule, PeopleProps } from '../../shared/screens';

/** MUI needs no provider: its default theme is there without one */
export const Provider: ManyModule['Provider'] = ({ children }) => children;

const State = ({ person }: { person: Person }) => (
  <Chip size="small" color={person.isActive ? 'success' : 'default'} label={stateOf(person)} />
);

export const Cards = ({ people }: PeopleProps) =>
  people.map((person) => (
    <div key={person.id} data-card>
      <Card variant="outlined">
        <CardContent>
          <h2>{person.name}</h2>
          <Avatar>{person.name.slice(0, 1)}</Avatar>
          <State person={person} />
          <FormControlLabel control={<Checkbox />} label="Follow" />
          <Button variant="contained">Open</Button>
        </CardContent>
      </Card>
    </div>
  ));

export const PeopleTable = ({ people }: PeopleProps) => (
  <TableContainer>
    <Table>
      <TableHead>
        <TableRow>
          {COLUMNS.map((title) => (
            <TableCell key={title}>{title}</TableCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {people.map((person) => (
          <TableRow key={person.id}>
            <TableCell component="th" scope="row">
              {person.name}
            </TableCell>
            <TableCell>{person.email}</TableCell>
            <TableCell>{person.role}</TableCell>
            <TableCell>
              <State person={person} />
            </TableCell>
            <TableCell>{person.amount}</TableCell>
            <TableCell>
              <Button variant="contained">Edit</Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </TableContainer>
);

/** The Data Grid is a package of its own, and shows at most 100 rows at a time in its MIT version */
export const dataTables: ManyModule['dataTables'] = {};
