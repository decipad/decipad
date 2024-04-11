import type { SVGProps } from 'react';

interface SVGRProps {
  title?: string;
  titleId?: string;
}
export const ThumbnailMongoDbLight = ({
  title,
  titleId,
  ...props
}: SVGProps<SVGSVGElement> & SVGRProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 40 40"
      role="img"
      aria-labelledby={titleId}
      {...props}
    >
      {title ? <title id={titleId}>{title}</title> : null}
      <rect width={40} height={40} fill="#ECF0F6" rx={8} />
      <path
        fill="#2B664C"
        d="M21.289 12.23a35.484 35.484 0 0 1-1.679-2.218.036.036 0 0 0-.053 0c-.145.21-.855 1.221-1.679 2.217-7.072 9.189 1.114 15.39 1.114 15.39l.069.047c.06.957.213 2.334.213 2.334h.611s.152-1.37.213-2.334l.07-.055c.007 0 8.193-6.193 1.12-15.382m-1.71 15.25s-.366-.32-.465-.483v-.016l.443-10.006c0-.03.046-.03.046 0l.442 10.006v.016c-.1.163-.465.482-.465.482"
      />
    </svg>
  );
};
