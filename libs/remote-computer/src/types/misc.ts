import type { Observable } from 'rxjs';
import type { Program } from '@decipad/computer-interfaces';

export type Subjected<T> = T extends Observable<infer U> ? U : never;

export interface GetRemoteComputerOptions {
  onError?: (error: Error) => void;
  initialProgram?: Program;
}
