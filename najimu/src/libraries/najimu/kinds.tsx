import {
  Accordion,
  Avatar,
  Badge,
  Button,
  Card,
  Choice,
  Dialog,
  DialogActions,
  Disclosure,
  FormField,
  Progress,
  Switch,
  TabPanel,
  Tabs,
  TextField,
  Tooltip,
  UiProvider,
} from '@najimu/ui/react';
import { useState } from 'react';

const VIEWS = [
  { id: 'items', title: 'Items' },
  { id: 'history', title: 'History' },
];

export function Kinds() {
  const [tab, setTab] = useState('items');
  return (
    <UiProvider>
      <main>
        <Button opens="leave">Leave</Button>
        <Dialog id="leave" title="Leave the team?">
          <p>You can come back later.</p>
          <DialogActions>
            <Button closes="leave">Cancel</Button>
          </DialogActions>
        </Dialog>
        <Tooltip text="Everyone can see it">
          {(control) => <Button {...control}>Publish</Button>}
        </Tooltip>
        <Choice type="checkbox" defaultChecked>
          Send me news
        </Choice>
        <Switch defaultChecked>Sound</Switch>
        <FormField label="Email">
          {(control) => <TextField {...control} type="email" name="email" />}
        </FormField>
        <Tabs id="order" label="Order" items={VIEWS} selected={tab} onSelect={setTab} />
        <TabPanel tabs="order" selected={tab}>
          {tab === 'items' ? 'Two coffees' : 'Ordered today'}
        </TabPanel>
        <Badge>New</Badge>
        <Card title="Report">Ready to read.</Card>
        <Accordion>
          <Disclosure title="When will it arrive?" name="questions" open>
            In 2 to 3 days.
          </Disclosure>
          <Disclosure title="Can I send it back?" name="questions">
            Yes, within 30 days.
          </Disclosure>
        </Accordion>
        <Avatar name="Ada Lovelace" />
        <Progress label="Upload" value={40} max={100} />
      </main>
    </UiProvider>
  );
}
