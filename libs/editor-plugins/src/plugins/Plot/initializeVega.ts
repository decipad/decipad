import { scheme } from 'vega';

export const initializeVega = () => {
  scheme('deciblues', [
    'rgba(69, 195, 235, 0.2)',
    'rgba(69, 195, 235, 0.3)',
    'rgba(69, 195, 235, 0.4)',
    'rgba(69, 195, 235, 0.5)',
    'rgba(69, 195, 235, 0.6)',
    'rgba(69, 195, 235, 0.7)',
    'rgba(69, 195, 235, 0.8)',
    'rgba(69, 195, 235, 0.9)',
    'rgba(69, 195, 235)',
  ]);

  scheme('sameblue', [
    'rgba(69, 195, 235)',
    'rgba(69, 195, 235)',
    'rgba(69, 195, 235)',
    'rgba(69, 195, 235)',
    'rgba(69, 195, 235)',
    'rgba(69, 195, 235)',
    'rgba(69, 195, 235)',
    'rgba(69, 195, 235)',
    'rgba(69, 195, 235)',
  ]);
};
