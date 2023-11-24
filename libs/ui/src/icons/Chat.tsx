import type { SVGProps } from 'react';
interface SVGRProps {
  title?: string;
  titleId?: string;
}
const ChatIcon = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 16 16"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <path
        fill="currentColor"
        fillOpacity={0.1}
        fillRule="evenodd"
        d="M4 3.09h8a2 2 0 0 1 2 2v4.4a2 2 0 0 1-2 2h-.8v1.117c0 .872-1.038 1.326-1.678.735l-1.643-1.516a1.009 1.009 0 0 1-.241-.335H4a2 2 0 0 1-2-2v-4.4a2 2 0 0 1 2-2"
        clipRule="evenodd"
      />
      <path
        fill="currentColor"
        d="M11.2 11.49v-.6h-.6v.6h.6m-1.678 1.852-.407.44.407-.44m-1.643-1.516-.407.44.407-.44m-.241-.335.549-.242-.158-.358h-.391v.6m4.362-9H4v1.2h8v-1.2Zm2.6 2.6a2.6 2.6 0 0 0-2.6-2.6v1.2a1.4 1.4 0 0 1 1.4 1.4h1.2m0 4.4v-4.4h-1.2v4.4h1.2m-2.6 2.6a2.6 2.6 0 0 0 2.6-2.6h-1.2a1.4 1.4 0 0 1-1.4 1.4v1.2m-.8 0h.8v-1.2h-.8v1.2m-.6-.6v1.116h1.2V11.49h-1.2m0 1.116a.4.4 0 0 1-.671.294l-.814.882c1.025.946 2.685.219 2.685-1.176h-1.2m-.671.294-1.643-1.516-.814.882 1.643 1.516.814-.882m-1.643-1.516a.409.409 0 0 1-.1-.136l-1.097.484c.086.196.215.378.383.534l.814-.882M4 12.09h3.638v-1.2H4v1.2m-2.6-2.6a2.6 2.6 0 0 0 2.6 2.6v-1.2a1.4 1.4 0 0 1-1.4-1.4H1.4m0-4.4v4.4h1.2v-4.4H1.4M4 2.49a2.6 2.6 0 0 0-2.6 2.6h1.2A1.4 1.4 0 0 1 4 3.69v-1.2"
      />
    </svg>
  );
};
export default ChatIcon;
