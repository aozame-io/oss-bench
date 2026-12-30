import {
  Accordion,
  Avatar,
  Badge,
  Button,
  Card,
  ChakraProvider,
  Checkbox,
  createSystem,
  defaultBaseConfig,
  Dialog,
  Field,
  Input,
  Portal,
  Progress,
  Switch,
  Tabs,
  Tooltip,
} from '@chakra-ui/react';
import {
  accordionSlotRecipe,
  avatarSlotRecipe,
  badgeRecipe,
  buttonRecipe,
  cardSlotRecipe,
  checkboxSlotRecipe,
  checkmarkRecipe,
  dialogSlotRecipe,
  fieldSlotRecipe,
  inputRecipe,
  progressSlotRecipe,
  spinnerRecipe,
  switchSlotRecipe,
  tabsSlotRecipe,
  tooltipSlotRecipe,
} from '@chakra-ui/react/theme';

import { PAGE, THEME } from './theme';

/** Only the looks of the components that are used, as the Chakra UI guide says for a small app */
const system = createSystem(defaultBaseConfig, {
  ...PAGE,
  theme: {
    ...THEME,
    recipes: {
      button: buttonRecipe,
      spinner: spinnerRecipe,
      input: inputRecipe,
      badge: badgeRecipe,
      checkmark: checkmarkRecipe,
    },
    slotRecipes: {
      checkbox: checkboxSlotRecipe,
      switch: switchSlotRecipe,
      dialog: dialogSlotRecipe,
      tabs: tabsSlotRecipe,
      field: fieldSlotRecipe,
      card: cardSlotRecipe,
      accordion: accordionSlotRecipe,
      avatar: avatarSlotRecipe,
      progress: progressSlotRecipe,
      tooltip: tooltipSlotRecipe,
    },
  },
});

export const Kinds = () => (
  <ChakraProvider value={system}>
    <main>
      <Dialog.Root>
        <Dialog.Trigger asChild>
          <Button>Leave</Button>
        </Dialog.Trigger>
        <Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Header>
                <Dialog.Title>Leave the team?</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>You can come back later.</Dialog.Body>
              <Dialog.Footer>
                <Dialog.ActionTrigger asChild>
                  <Button>Cancel</Button>
                </Dialog.ActionTrigger>
              </Dialog.Footer>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <Button>Publish</Button>
        </Tooltip.Trigger>
        <Portal>
          <Tooltip.Positioner>
            <Tooltip.Content>Everyone can see it</Tooltip.Content>
          </Tooltip.Positioner>
        </Portal>
      </Tooltip.Root>
      <Checkbox.Root defaultChecked>
        <Checkbox.HiddenInput />
        <Checkbox.Control />
        <Checkbox.Label>Send me news</Checkbox.Label>
      </Checkbox.Root>
      <Switch.Root defaultChecked>
        <Switch.HiddenInput />
        <Switch.Control />
        <Switch.Label>Sound</Switch.Label>
      </Switch.Root>
      <Field.Root>
        <Field.Label>Email</Field.Label>
        <Input type="email" name="email" />
      </Field.Root>
      <Tabs.Root defaultValue="items">
        <Tabs.List aria-label="Order">
          <Tabs.Trigger value="items">Items</Tabs.Trigger>
          <Tabs.Trigger value="history">History</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="items">Two coffees</Tabs.Content>
        <Tabs.Content value="history">Ordered today</Tabs.Content>
      </Tabs.Root>
      <Badge>New</Badge>
      <Card.Root>
        <Card.Header>
          <Card.Title>Report</Card.Title>
        </Card.Header>
        <Card.Body>Ready to read.</Card.Body>
      </Card.Root>
      <Accordion.Root defaultValue={['arrive']}>
        <Accordion.Item value="arrive">
          <Accordion.ItemTrigger>
            When will it arrive? <Accordion.ItemIndicator />
          </Accordion.ItemTrigger>
          <Accordion.ItemContent>
            <Accordion.ItemBody>In 2 to 3 days.</Accordion.ItemBody>
          </Accordion.ItemContent>
        </Accordion.Item>
        <Accordion.Item value="back">
          <Accordion.ItemTrigger>
            Can I send it back? <Accordion.ItemIndicator />
          </Accordion.ItemTrigger>
          <Accordion.ItemContent>
            <Accordion.ItemBody>Yes, within 30 days.</Accordion.ItemBody>
          </Accordion.ItemContent>
        </Accordion.Item>
      </Accordion.Root>
      <Avatar.Root>
        <Avatar.Fallback name="Ada Lovelace" />
      </Avatar.Root>
      <Progress.Root value={40}>
        <Progress.Track aria-label="Upload">
          <Progress.Range />
        </Progress.Track>
      </Progress.Root>
    </main>
  </ChakraProvider>
);
