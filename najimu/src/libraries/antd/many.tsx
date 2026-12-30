import { Avatar, Button, Card, Checkbox, Table, Tag, type TableProps } from 'antd';
import { useState, type Key } from 'react';

import { stateOf, type Person } from '../../shared/people';
import type { ManyModule, PeopleProps } from '../../shared/screens';

/** Ant Design needs no provider: its default theme is there without one */
export const Provider: ManyModule['Provider'] = ({ children }) => children;

const State = ({ person }: { person: Person }) => (
  <Tag color={person.isActive ? 'success' : 'default'}>{stateOf(person)}</Tag>
);

export const Cards = ({ people }: PeopleProps) =>
  people.map((person) => (
    <div key={person.id} data-card>
      <Card title={person.name}>
        <Avatar>{person.name.slice(0, 1)}</Avatar>
        <State person={person} />
        <Checkbox>Follow</Checkbox>
        <Button>Open</Button>
      </Card>
    </div>
  ));

type Columns = NonNullable<TableProps<Person>['columns']>;
const AMOUNT = { title: 'Amount', dataIndex: 'amount', width: 120 };
const columnsWith = (amount: Columns[number]): Columns => [
  { title: 'Name', dataIndex: 'name', rowScope: 'row', width: 200 },
  { title: 'Email', dataIndex: 'email', width: 240 },
  { title: 'Role', dataIndex: 'role', width: 100 },
  { title: 'State', key: 'state', width: 100, render: (_, person) => <State person={person} /> },
  amount,
  { title: 'Edit', key: 'edit', width: 100, render: () => <Button>Edit</Button> },
];
const COLUMNS = columnsWith(AMOUNT);
const SORTED = columnsWith({ ...AMOUNT, sorter: (a, b) => a.amount - b.amount });

/** Ant Design has one table for both. Here without what a plain table lacks */
export const PeopleTable = ({ people }: PeopleProps) => (
  <Table rowKey="id" columns={COLUMNS} dataSource={people} pagination={false} />
);

const VIRTUAL = { virtual: true, scroll: { x: 860, y: 600 } };

const dataTableWith = (more: TableProps<Person>) =>
  function PeopleData({ people }: PeopleProps) {
    const [selected, setSelected] = useState<Key[]>([]);
    return (
      <Table
        rowKey="id"
        columns={SORTED}
        dataSource={people}
        pagination={false}
        rowSelection={{ selectedRowKeys: selected, onChange: setSelected }}
        {...more}
      />
    );
  };

export const dataTables: ManyModule['dataTables'] = {
  Table: dataTableWith({}),
  'Table virtual': dataTableWith(VIRTUAL),
};
