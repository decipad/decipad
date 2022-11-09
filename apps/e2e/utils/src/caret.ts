export const getCaretPosition = async ({ page }): Promise<number | undefined> =>
  page.evaluate('window.getSelection()?.anchorOffset');
