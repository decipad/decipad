/* eslint-disable no-use-before-define */
export type WithDecoded<TEncoded, TDecoded> = TEncoded & {
  __decoded?: WithEncoded<TDecoded, TEncoded>;
};

export type WithEncoded<TDecoded, TEncoded> = TDecoded & {
  __encoded?: WithDecoded<TEncoded, TDecoded>;
};
