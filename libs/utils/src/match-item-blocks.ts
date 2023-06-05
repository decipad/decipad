export type ItemBlockId = {
  identifier: string;
  blockId?: string;
  columnId?: string;
  explanation?: string;
};

export const matchItemBlocks = (a: ItemBlockId, b: ItemBlockId | undefined) => {
  if (a.blockId && b?.blockId) {
    if (a.columnId || b?.columnId) {
      return (
        a.columnId === b.columnId &&
        (!a?.identifier || !b?.identifier
          ? true
          : a.identifier === b.identifier)
      );
    }
    return (
      a.blockId === b.blockId &&
      (!a?.identifier || !b?.identifier
        ? true
        : a.identifier === b.identifier) &&
      (!a?.explanation || !b?.explanation
        ? true
        : a.explanation === b.explanation)
    );
  }
  return a.identifier === b?.identifier;
};
