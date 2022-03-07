import { PlatePluginComponent } from '@udecode/plate';
import * as allComponents from './';
export * from './code';
export { Input } from './Input/Input';
export { RangeInput } from './Input/RangeInput';
export * from './slash-commands';
export { Table } from './Table';
export * from './text';

export const all = () => allComponents as Record<string, PlatePluginComponent>;
