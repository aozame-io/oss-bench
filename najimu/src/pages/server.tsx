import { draw } from '#draw';
import { Kinds } from '#kinds';
import { PeopleTable, Provider } from '#many';

import { peopleOf } from '../shared/people';

const PEOPLE = peopleOf(1000);

export const kinds = (): string => draw(<Kinds />);
export const table = (): string =>
  draw(
    <Provider>
      <PeopleTable people={PEOPLE} />
    </Provider>,
  );
