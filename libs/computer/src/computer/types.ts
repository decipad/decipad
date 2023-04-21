import { BehaviorSubject } from 'rxjs';
import { NotebookResults } from '../types';

export type ResultStream = BehaviorSubject<NotebookResults>;
