import { blue100, blue300, blue500 } from '../../primitives';

export const Callout = (): ReturnType<React.FC> => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Callout</title>
    <rect width={40} height={40} rx={6} fill={blue100.rgb} />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M32 10.5C32 10.7761 31.7761 11 31.5 11H8.5C8.22386 11 8 10.7761 8 10.5C8 10.2239 8.22386 10 8.5 10H31.5C31.7761 10 32 10.2239 32 10.5Z"
      fill={blue300.rgb}
    />
    <rect x={8} y={14} width={24} height={8} rx={1} fill={blue500.rgb} />
    <rect x={9} y={15} width={2} height={2} rx={1} fill={blue300.rgb} />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M32 25.5C32 25.7761 31.7761 26 31.5 26H8.5C8.22386 26 8 25.7761 8 25.5C8 25.2239 8.22386 25 8.5 25H31.5C31.7761 25 32 25.2239 32 25.5Z"
      fill={blue300.rgb}
    />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M32 29.5C32 29.7761 31.7761 30 31.5 30H8.5C8.22386 30 8 29.7761 8 29.5C8 29.2239 8.22386 29 8.5 29H31.5C31.7761 29 32 29.2239 32 29.5Z"
      fill={blue300.rgb}
    />
  </svg>
);

/*
<svg width={40} height={40} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width={40} height={40} rx={6} fill="#D6E0FD" />
  <path fillRule="evenodd" clipRule="evenodd" d="M32 10.5C32 10.7761 31.7761 11 31.5 11H8.5C8.22386 11 8 10.7761 8 10.5C8 10.2239 8.22386 10 8.5 10H31.5C31.7761 10 32 10.2239 32 10.5Z" fill="#84A3F9" />
  <rect x={8} y={14} width={24} height={8} rx={1} fill="#3266F5" />
  <rect x={9} y={15} width={2} height={2} rx={1} fill="#84A3F9" />
  <path fillRule="evenodd" clipRule="evenodd" d="M32 25.5C32 25.7761 31.7761 26 31.5 26H8.5C8.22386 26 8 25.7761 8 25.5C8 25.2239 8.22386 25 8.5 25H31.5C31.7761 25 32 25.2239 32 25.5Z" fill="#84A3F9" />
  <path fillRule="evenodd" clipRule="evenodd" d="M32 29.5C32 29.7761 31.7761 30 31.5 30H8.5C8.22386 30 8 29.7761 8 29.5C8 29.2239 8.22386 29 8.5 29H31.5C31.7761 29 32 29.2239 32 29.5Z" fill="#84A3F9" />
</svg>
*/
