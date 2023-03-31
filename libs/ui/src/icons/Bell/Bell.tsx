import { FC } from 'react';
import { cssVar, brand600 } from '../../primitives';

export interface BellProps {
  notification?: boolean;
  notificationBackground?: string;
}

export const Bell = ({ notification = false }: BellProps): ReturnType<FC> => {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <title>Bell</title>
      {notification ? (
        <>
          <path
            fill-rule="evenodd"
            clip-rule="evenodd"
            d="M16.2759 11.9934L17.2284 14.0349C17.5686 14.7642 17.0362 15.6 16.2315 15.6H7.80151C6.99678 15.6 6.46443 14.7642 6.80465 14.0349L7.79582 11.9104V10.6522C7.79582 8.64613 9.17689 6.95869 11.0398 6.51433C11.0244 6.67414 11.0165 6.83615 11.0165 7.00001C11.0165 7.25564 11.0357 7.50679 11.0727 7.7521C9.86888 8.15204 8.99582 9.29631 8.99582 10.6522V11.9326C8.99582 12.0933 8.96061 12.252 8.89267 12.3977L7.95851 14.4H16.0745L15.1403 12.3977C15.0724 12.252 15.0372 12.0933 15.0372 11.9326V11.9041C15.3539 11.967 15.6813 12 16.0165 12C16.1035 12 16.19 11.9978 16.2759 11.9934Z"
            fill={cssVar('currentTextColor')}
          />
          <circle cx="16.0166" cy="7" r="3" fill={brand600.hex} />
          <path
            d="M10.0166 15C10.0166 15 10.0166 17 12.0166 17C14.0166 17 14.0166 15 14.0166 15"
            stroke={cssVar('currentTextColor')}
            stroke-width="1.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </>
      ) : (
        <>
          <path
            d="M15.6676 13.144C15.6367 13.0778 15.6207 13.0056 15.6207 12.9326V11.6522C15.6207 9.63513 13.9997 8 12 8C10.0004 8 8.37931 9.63514 8.37931 11.6522V12.9326C8.37931 13.0056 8.36331 13.0778 8.33243 13.144L7.33189 15.2886C7.17724 15.6201 7.41922 16 7.785 16H16.215C16.5808 16 16.8228 15.6201 16.6681 15.2886L15.6676 13.144Z"
            fill="transparent"
            stroke={cssVar('currentTextColor')}
            stroke-width="1.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M10 16C10 16 10 18 12 18C14 18 14 16 14 16"
            stroke={cssVar('currentTextColor')}
            stroke-width="1.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </>
      )}
    </svg>
  );
};
