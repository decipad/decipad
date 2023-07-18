import { isValidElementType } from 'react-is';
import * as icons from '../icons';

export const userIconKeys = [
  'Announcement',
  'Heart',
  'Pin',
  'ShoppingCart',
  'Coffee',
  'World',
  'TableSmall',
  'AnnotationWarning',
  'Frame',
  'Paperclip',
  'Wallet',
  'Star',
  'Crown',
  'Battery',
  'Happy',
  'Key',
  'Moon',
  'LightBulb',
  'Health',
  'Card',
  'Music',
  'Movie',
  'People',
  'Server',
  'Leaf',
  'Clock',
  'Percentage',
  'Bolt',
  'Car',
  'Message',
  'Sunrise',
  'Compass',
  'Trophy',
  'Virus',
  'Plane',
  'Education',
  'Spider',
  'Rocket',
  'Sparkles',
  'Beach',
  'Deci',
  'Activity',
  'Photo',
  'Truck',
  'Shirt',
  'CatPaw',
  'CPU',
  'Switch2',
  'Wheat',
  'Guitar',
] as const;

userIconKeys.forEach((key) => {
  if (!isValidElementType(icons[key])) {
    throw new Error(`Missing user icon ${key}`);
  }
});

export type UserIconKey = typeof userIconKeys[number];
