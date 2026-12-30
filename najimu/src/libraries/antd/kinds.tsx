import {
  Avatar,
  Button,
  Card,
  Checkbox,
  Collapse,
  Input,
  Modal,
  Progress,
  Switch,
  Tabs,
  Tag,
  Tooltip,
} from 'antd';
import { useState } from 'react';

const VIEWS = [
  { key: 'items', label: 'Items', children: 'Two coffees' },
  { key: 'history', label: 'History', children: 'Ordered today' },
];
const QUESTIONS = [
  { key: 'arrive', label: 'When will it arrive?', children: 'In 2 to 3 days.' },
  { key: 'back', label: 'Can I send it back?', children: 'Yes, within 30 days.' },
];

export function Kinds() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <main>
      <Button onClick={() => setIsOpen(true)}>Leave</Button>
      <Modal
        open={isOpen}
        onCancel={() => setIsOpen(false)}
        title="Leave the team?"
        footer={<Button onClick={() => setIsOpen(false)}>Cancel</Button>}
      >
        You can come back later.
      </Modal>
      <Tooltip title="Everyone can see it">
        <Button>Publish</Button>
      </Tooltip>
      <Checkbox defaultChecked>Send me news</Checkbox>
      <label>
        <Switch defaultChecked /> Sound
      </label>
      <label>
        Email <Input type="email" name="email" />
      </label>
      <Tabs items={VIEWS} />
      <Tag>New</Tag>
      <Card title="Report">Ready to read.</Card>
      <Collapse items={QUESTIONS} defaultActiveKey="arrive" />
      <Avatar>AL</Avatar>
      <Progress percent={40} aria-label="Upload" />
    </main>
  );
}
