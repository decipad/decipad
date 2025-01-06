import percySnapshot from '@percy/playwright';
import type { Page } from '@playwright/test';

const snapshotsTaken = new Set<string>();

export const snapshot = async (
  page: Page,
  name: string,
  options: { mobile?: boolean; midSize?: boolean } = {
    mobile: false,
    midSize: false,
  }
): Promise<void> => {
  if (!process.env.PERCY_TOKEN || snapshotsTaken.has(name)) {
    return;
  }
  snapshotsTaken.add(name);

  try {
    await percySnapshot(page, name, {
      widths: [options.mobile ? 375 : undefined, options.midSize ? 768 : undefined, 1380].filter((n) => n != null),
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('error taking snapshot:', err);
  }
};
