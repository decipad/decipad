import { Array as YArray, Text as YText, Map as YMap } from 'yjs';

export type LeafElement = YMap<YText>;
export type RootElement = YMap<YArray<LeafElement> | string>;
export type Doc = YArray<RootElement>;
