export type PlainObject = {
  [key: string]: unknown;
};

export interface PlotResultProps {
  readonly data: PlainObject;
  readonly repeatedColumns?: string[];
}
