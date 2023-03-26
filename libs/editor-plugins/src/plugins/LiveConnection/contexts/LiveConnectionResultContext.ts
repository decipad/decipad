import { ImportResult } from '@decipad/import';
import { createContext } from 'react';
import { Subject } from 'rxjs';

type LiveConnectionResult$ = Subject<ImportResult>;

export const LiveConnectionResultContext = createContext<LiveConnectionResult$>(
  new Subject()
);
