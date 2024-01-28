import { isValidElementType } from 'react-is';
import * as icons from '../icons/notebook-icons';
import { userIconKeys } from '@decipad/editor-types';

userIconKeys.forEach((key) => {
  if (!isValidElementType(icons[key])) {
    throw new Error(`Missing user icon ${key}`);
  }
});

// receipt
// kiosk
// pinonmap
// virus (move)
// piggubank
// headphones
// party
// cocktail
// solarpanel
// construction
