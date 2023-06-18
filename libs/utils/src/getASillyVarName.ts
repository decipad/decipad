/* eslint-disable no-bitwise */
export const getASillyVarName = () => {
  return `a${(~~(Math.random() * 1e9)).toString(36)}`;
};
