// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';
import { EMPTY_PACKAGE } from './LogicPackage';
import { EMPTY_STREAM, makeStream } from './Stream';

export const nil = EMPTY_PACKAGE; // a goal needs a package; therefore it initially receives 'nil' (the first package)

export const win = (pack: logic.Package) => makeStream(pack ?? nil);

export const fail = () => EMPTY_STREAM;
