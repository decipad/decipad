import { css } from '@emotion/react';
import { Children, FC, PropsWithChildren } from 'react';
import { Tag } from '../../atoms';
import * as icons from '../../icons';
import { cssVar, p13Medium } from '../../primitives';
import { slimBlockWidth } from '../../styles/editor-layout';

const editableLiveCaptionStyles = css({
  maxWidth: `${slimBlockWidth}px`,
  marginBottom: '8px',
});

const tableTitleWrapper = css({
  alignItems: 'center',
  display: 'flex',
  gap: '9px',
  lineBreak: 'unset',
  width: 'min-content',
  background: cssVar('liveDataBackgroundColor'),
  borderRadius: '8px',
  padding: '2px 12px 2px 8px',
});

const iconWrapperStyles = css({
  padding: '4px',
  height: '16px',
  width: '16px',
  marginTop: '0',
  transform: 'translateY(-7%)',
});

const iconSvgStyles = css({
  'svg > path': {
    fill: cssVar('liveDataBackgroundColor'),
    stroke: cssVar('liveDataTextColor'),
  },
});

const editableTableCaptionStyles = css({
  ...p13Medium,
  color: cssVar('liveDataTextColor'),
});
type EditableTableCaptionProps = PropsWithChildren<{
  empty?: boolean;
  source?: string;
  url?: string;
}>;

export const EditableLiveDataCaption: FC<EditableTableCaptionProps> = ({
  empty = false,
  source,
  url,
  children,
}) => {
  const [caption] = Children.toArray(children);

  return (
    <div css={editableLiveCaptionStyles}>
      <div css={tableTitleWrapper}>
        <div css={[iconWrapperStyles, iconSvgStyles]} contentEditable={false}>
          <icons.Zap />
        </div>
        <div
          aria-placeholder={empty ? 'LiveConnection' : ''}
          css={[editableTableCaptionStyles]}
        >
          {caption}
        </div>
        {source && (
          <Tag
            explanation={
              url && (
                <a href={url} rel="noreferrer" target="_blank">
                  {url} [{source.trim()}]
                </a>
              )
            }
          >
            <span
              css={css({
                textTransform: 'uppercase',
                color: 'rgba(106, 95, 33, 0.5)',
              })}
            >
              LIVE
            </span>
          </Tag>
        )}
      </div>
    </div>
  );
};
