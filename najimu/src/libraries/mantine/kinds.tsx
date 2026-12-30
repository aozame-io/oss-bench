import './styles';
import '@mantine/core/styles/Overlay.css';
import '@mantine/core/styles/CloseButton.css';
import '@mantine/core/styles/ModalBase.css';
import '@mantine/core/styles/Modal.css';
import '@mantine/core/styles/Switch.css';
import '@mantine/core/styles/Tabs.css';
import '@mantine/core/styles/Accordion.css';
import '@mantine/core/styles/Progress.css';
import '@mantine/core/styles/Tooltip.css';
import {
  Accordion,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  MantineProvider,
  Modal,
  Progress,
  Switch,
  Tabs,
  TextInput,
  Tooltip,
} from '@mantine/core';
import { useState } from 'react';

export function Kinds() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <MantineProvider>
      <main>
        <Button onClick={() => setIsOpen(true)}>Leave</Button>
        <Modal opened={isOpen} onClose={() => setIsOpen(false)} title="Leave the team?">
          <p>You can come back later.</p>
          <Button onClick={() => setIsOpen(false)}>Cancel</Button>
        </Modal>
        <Tooltip label="Everyone can see it">
          <Button>Publish</Button>
        </Tooltip>
        <Checkbox defaultChecked label="Send me news" />
        <Switch defaultChecked label="Sound" />
        <TextInput label="Email" type="email" name="email" />
        <Tabs defaultValue="items">
          <Tabs.List aria-label="Order">
            <Tabs.Tab value="items">Items</Tabs.Tab>
            <Tabs.Tab value="history">History</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="items">Two coffees</Tabs.Panel>
          <Tabs.Panel value="history">Ordered today</Tabs.Panel>
        </Tabs>
        <Badge>New</Badge>
        <Card withBorder>
          <h2>Report</h2>
          Ready to read.
        </Card>
        <Accordion defaultValue="arrive">
          <Accordion.Item value="arrive">
            <Accordion.Control>When will it arrive?</Accordion.Control>
            <Accordion.Panel>In 2 to 3 days.</Accordion.Panel>
          </Accordion.Item>
          <Accordion.Item value="back">
            <Accordion.Control>Can I send it back?</Accordion.Control>
            <Accordion.Panel>Yes, within 30 days.</Accordion.Panel>
          </Accordion.Item>
        </Accordion>
        <Avatar name="Ada Lovelace" />
        <Progress value={40} aria-label="Upload" />
      </main>
    </MantineProvider>
  );
}
