import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Avatar,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  LinearProgress,
  OutlinedInput,
  Switch,
  Tab,
  Tabs,
  Tooltip,
} from '@mui/material';
import { useState } from 'react';

export function Kinds() {
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState('items');
  return (
    <main>
      <Button variant="contained" onClick={() => setIsOpen(true)}>
        Leave
      </Button>
      <Dialog open={isOpen} onClose={() => setIsOpen(false)}>
        <DialogTitle>Leave the team?</DialogTitle>
        <DialogContent>You can come back later.</DialogContent>
        <DialogActions>
          <Button onClick={() => setIsOpen(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
      <Tooltip title="Everyone can see it">
        <Button variant="contained">Publish</Button>
      </Tooltip>
      <FormControlLabel control={<Checkbox defaultChecked />} label="Send me news" />
      <FormControlLabel control={<Switch defaultChecked />} label="Sound" />
      <FormControl>
        <InputLabel htmlFor="email">Email</InputLabel>
        <OutlinedInput id="email" label="Email" type="email" name="email" />
      </FormControl>
      <Tabs value={tab} onChange={(_, next: string) => setTab(next)} aria-label="Order">
        <Tab value="items" label="Items" />
        <Tab value="history" label="History" />
      </Tabs>
      <div role="tabpanel">{tab === 'items' ? 'Two coffees' : 'Ordered today'}</div>
      <Chip label="New" />
      <Card variant="outlined">
        <CardContent>
          <h2>Report</h2>
          Ready to read.
        </CardContent>
      </Card>
      <Accordion defaultExpanded>
        <AccordionSummary>When will it arrive?</AccordionSummary>
        <AccordionDetails>In 2 to 3 days.</AccordionDetails>
      </Accordion>
      <Accordion>
        <AccordionSummary>Can I send it back?</AccordionSummary>
        <AccordionDetails>Yes, within 30 days.</AccordionDetails>
      </Accordion>
      <Avatar>AL</Avatar>
      <LinearProgress variant="determinate" value={40} aria-label="Upload" />
    </main>
  );
}
