import { test as setup } from '@playwright/test';
import { loginLocalhost } from './login-localhost';
import { STORAGE_STATE, STORAGE_STATE2 } from '../../playwright.config';

setup('Login user and save state', async ({ context, page }) => {
  await loginLocalhost(context, page, STORAGE_STATE);
  await loginLocalhost(context, page, STORAGE_STATE2);
});
