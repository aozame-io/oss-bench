/** What a tool has to say about itself to take part. Add a tool: one entry in react.ts or vue.ts. */
export type Framework = 'react' | 'vue';

/** How the catalog's CSF stories reach the tool: as they are, or through a wrapper in adapters/. */
export type StoryForm = 'csf' | 'ladle' | 'storylite' | 'histoire';

/**
 * plain: what every tool can do (stories without play functions, no mocks, no accessibility checks).
 * full:  what only Soroe and Storybook do (play functions, API mocks, accessibility checks, docs).
 */
export type Profile = 'plain' | 'full';

export type StoryRef = {
  /** "Components/Button" */
  readonly title: string;
  /** Export name: "Primary" */
  readonly name: string;
  /** Path of the story file without extension, from the project: "src/c0/Button" */
  readonly file: string;
  /** Place of the export in its file, from 0 */
  readonly index: number;
};

export type Tool = {
  readonly name: string;
  /** The package whose version stands for the tool in the tables. */
  readonly pkg: string;
  readonly framework: Framework;
  readonly profile: Profile;
  readonly form: StoryForm;
  /** Exact versions; the framework itself and msw come from BASE. */
  readonly deps: Readonly<Record<string, string>>;
  /** Files written into the project. */
  readonly files: Readonly<Record<string, string>>;
  /** Where the stories import `fn` / `expect` from, and their types. */
  readonly testModule: string;
  readonly typesModule: string;
  readonly appendToPreview?: string;
  readonly build: { readonly cmd: readonly string[]; readonly out: string };
  /** Removed before every cold run: bundler and compile caches. */
  readonly caches: readonly string[];
  readonly dev: (port: number) => readonly string[];
  /** Address of a story inside the tool's own UI (dev server and static build alike). */
  readonly uiUrl: (base: string, s: StoryRef) => string;
  /** Address of one story alone in the static build. */
  readonly storyUrl: (base: string, s: StoryRef) => string;
  /** Runs every story as a test (full profile only). */
  readonly test?: readonly string[];
};
