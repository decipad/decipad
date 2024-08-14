import { type Locator } from '@playwright/test';
import { timeout } from './timeout';

export interface HoverAndClickOptions {
  hover?: boolean;
  click?: boolean;
  force?: boolean;
}
const defaultOptions: HoverAndClickOptions = {
  hover: true,
  click: true,
  force: false,
};

export const hoverAndClick = async (
  locator: Locator,
  { hover, click, force }: HoverAndClickOptions = defaultOptions
) => {
  if (hover) {
    await timeout(1000);
    await locator.hover({ force });
  }
  if (click) {
    await timeout(1000);
    await locator.click({ force });
  }
};
