import { OneResult } from '@decipad/language';
import { createContext } from 'react';

export * from './block';
export * from './results';
export * from './computer';

export const TableSelectionNumbersContext = createContext((_x: OneResult[][]) => {});
