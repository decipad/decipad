export type WithDecoded<TEncoded, TDecoded> = TEncoded & {
  __decoded?: TDecoded;
};

export type WithEncoded<TDecoded, TEncoded> = TDecoded & {
  __encoded?: TEncoded;
};
