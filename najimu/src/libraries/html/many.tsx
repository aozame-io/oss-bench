import { COLUMNS, stateOf } from '../../shared/people';
import type { ManyModule, PeopleProps } from '../../shared/screens';

export const Provider: ManyModule['Provider'] = ({ children }) => children;

export const Cards = ({ people }: PeopleProps) =>
  people.map((person) => (
    <section key={person.id} data-card>
      <h2>{person.name}</h2>
      <span>{person.name.slice(0, 1)}</span>
      <span>{stateOf(person)}</span>
      <label>
        <input type="checkbox" /> Follow
      </label>
      <button type="button">Open</button>
    </section>
  ));

export const PeopleTable = ({ people }: PeopleProps) => (
  <table>
    <thead>
      <tr>
        {COLUMNS.map((title) => (
          <th key={title}>{title}</th>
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
            <span>{stateOf(person)}</span>
          </td>
          <td>{person.amount}</td>
          <td>
            <button type="button">Edit</button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

export const dataTables: ManyModule['dataTables'] = {};
