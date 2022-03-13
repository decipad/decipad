/* eslint-disable import/newline-after-import */
/* eslint-disable import/first */

export * from './element-kinds';
export * from './elements';
export * from './mark-kinds';
export * from './tables';
export { markKinds };
import * as elementKinds from './element-kinds';
import * as markKinds from './mark-kinds';
export type MarkKind = typeof markKinds[keyof typeof markKinds];

export type ElementKind = typeof elementKinds[keyof typeof elementKinds];
