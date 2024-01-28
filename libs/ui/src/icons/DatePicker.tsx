import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const DatePicker = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 40 41"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <g fill="currentColor" clipPath="url(#DatePicker_svg__a)">
        <path
          fillOpacity={0.2}
          d="M32 .5H8a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h24a8 8 0 0 0 8-8v-24a8 8 0 0 0-8-8"
        />
        <path
          stroke="currentColor"
          d="M14.15 11a.85.85 0 0 1 1.7 0v1.85h-1.7V11ZM24.15 11a.85.85 0 0 1 1.7 0v1.85h-1.7V11Z"
        />
        <path
          stroke="currentColor"
          d="M25.5 12.15h-11a3.35 3.35 0 0 0-3.35 3.35v11c0 1.85 1.5 3.35 3.35 3.35h11c1.85 0 3.35-1.5 3.35-3.35v-11c0-1.85-1.5-3.35-3.35-3.35Z"
        />
        <path
          stroke="currentColor"
          d="M11.15 15.5c0-1.85 1.5-3.35 3.35-3.35h11c1.85 0 3.35 1.5 3.35 3.35v1.35h-17.7V15.5Z"
        />
        <path d="M16.03 25.5v-.645l1.737-1.68c.166-.165.305-.312.416-.44.11-.128.194-.253.249-.373a.911.911 0 0 0 .083-.386.72.72 0 0 0-.107-.4.711.711 0 0 0-.296-.26.966.966 0 0 0-.428-.091.89.89 0 0 0-.433.101.702.702 0 0 0-.288.282.895.895 0 0 0-.1.436H16c0-.313.073-.585.218-.817a1.46 1.46 0 0 1 .598-.537c.256-.127.55-.19.88-.19.336 0 .63.062.885.186.254.123.451.293.592.508.141.215.212.46.212.737 0 .184-.036.366-.107.544a2.307 2.307 0 0 1-.38.592c-.178.217-.43.48-.754.788l-.863.865v.033h2.18v.747h-3.432M20.106 24.585v-.71l2.124-3.308h.602v1.012h-.367l-1.43 2.233v.038H24v.735h-3.894m2.388.915v-1.132l.01-.318v-3.483h.855V25.5h-.865" />
      </g>
      <defs>
        <clipPath id="DatePicker_svg__a">
          <path fill="#fff" d="M0 .5h40v40H0z" />
        </clipPath>
      </defs>
    </svg>
  );
};
