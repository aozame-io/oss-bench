/** What `measure/build.ts` puts the files of one library in the place of */
declare module '#kinds' {
  export const Kinds: import('./screens').KindsModule['Kinds'];
}
declare module '#many' {
  export const Provider: import('./screens').ManyModule['Provider'];
  export const Cards: import('./screens').ManyModule['Cards'];
  export const PeopleTable: import('./screens').ManyModule['PeopleTable'];
  export const dataTables: import('./screens').ManyModule['dataTables'];
}
declare module '#draw' {
  export const draw: (page: import('react').ReactNode) => string;
}
declare module '*.css';
