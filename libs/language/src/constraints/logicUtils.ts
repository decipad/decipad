// eslint-disable-next-line no-restricted-imports
import { constraints } from '@decipad/language-types';
import { EMPTY_PACKAGE } from './Package';
import { EMPTY_STREAM, makeStream } from './Stream';

export const win = (pack: constraints.Package) => makeStream(pack || nil);

export const fail = () => EMPTY_STREAM;

export const nil = EMPTY_PACKAGE; // a goal needs a package; therefore it initially receives 'nil' (the first package)
