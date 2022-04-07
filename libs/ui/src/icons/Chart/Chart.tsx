import { FC } from 'react';
import { orange100, orange200, orange500 } from '../../primitives';

export const Chart = (): ReturnType<FC> => {
  return (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <title>Chart</title>
      <path
        d="M0 9.6C0 6.23969 0 4.55953 0.653961 3.27606C1.2292 2.14708 2.14708 1.2292 3.27606 0.653961C4.55953 0 6.23969 0 9.6 0H30.4C33.7603 0 35.4405 0 36.7239 0.653961C37.8529 1.2292 38.7708 2.14708 39.346 3.27606C40 4.55953 40 6.23969 40 9.6V30.4C40 33.7603 40 35.4405 39.346 36.7239C38.7708 37.8529 37.8529 38.7708 36.7239 39.346C35.4405 40 33.7603 40 30.4 40H9.6C6.23969 40 4.55953 40 3.27606 39.346C2.14708 38.7708 1.2292 37.8529 0.653961 36.7239C0 35.4405 0 33.7603 0 30.4V9.6Z"
        fill={orange100.rgb} // orange 100
      />
      <path
        d="M10.375 28.0371H29.625"
        stroke={orange500.rgb} // orange 500
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.238 21.4549V27.7888C12.238 27.926 12.3492 28.0372 12.4864 28.0372H16.9574C17.0946 28.0372 17.2058 27.926 17.2058 27.7888V21.4549C17.2058 21.3177 17.0946 21.2065 16.9574 21.2065H12.4864C12.3492 21.2065 12.238 21.3177 12.238 21.4549Z"
        fill={orange200.rgb} // orange 200
        stroke={orange500.rgb} // orange 500
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M22.1733 17.1083V27.7889C22.1733 27.9261 22.0621 28.0373 21.9249 28.0373H17.454C17.3168 28.0373 17.2056 27.9261 17.2056 27.7889V17.1083C17.2056 16.9711 17.3168 16.8599 17.454 16.8599H21.9249C22.0621 16.8599 22.1733 16.9711 22.1733 17.1083Z"
        fill={orange200.rgb} // orange 200
        stroke={orange500.rgb} // orange 500
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M27.762 12.7611V27.7885C27.762 27.9257 27.6508 28.0369 27.5137 28.0369H22.4217C22.2845 28.0369 22.1733 27.9257 22.1733 27.7885V12.7611C22.1733 12.6239 22.2845 12.5127 22.4217 12.5127H27.5137C27.6508 12.5127 27.762 12.6239 27.762 12.7611Z"
        fill="white"
        stroke={orange500.rgb} // orange 500
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>

    /**
    <svg fill="none" viewBox="0 0 24 24">
      <title>Chart</title>
      <circle
        cx={12}
        cy={12}
        r="7.25"
        stroke={cssVar('currentTextColor')}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <path
        stroke={cssVar('currentTextColor')}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M11.75 5V10.25C11.75 11.3546 12.6454 12.25 13.75 12.25H19"
      />
    </svg> */
  );
};
