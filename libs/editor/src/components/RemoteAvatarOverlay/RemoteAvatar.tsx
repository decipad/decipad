/* eslint-disable no-underscore-dangle */
import { useTEditorRef } from '@decipad/editor-types';
import { OpaqueColor, RemoteAvatar as UIRemoteAvatar } from '@decipad/ui';
import { Session } from 'next-auth';
import { FC, RefObject } from 'react';
import { Range } from 'slate';
import { getNodeEntries, toDOMNode, isText } from '@udecode/plate';

interface RemoteAvatarProps {
  cursor: {
    data: Session & {
      style: {
        _backgroundColor: OpaqueColor;
      };
    };
    selection: Range;
  };
  containerRef: RefObject<HTMLElement>;
}

export const RemoteAvatar: FC<RemoteAvatarProps> = ({
  cursor,
  containerRef,
}) => {
  const {
    data: { user },
    selection,
  } = cursor;

  const editor = useTEditorRef();

  const entries = Array.from(
    getNodeEntries(editor, {
      at: selection.focus,
      // block: true,
      match: isText,
    })
  );

  if (!entries.length) {
    return null;
  }
  const [firstEntry] = entries;
  const node = toDOMNode(editor, firstEntry[0]);
  if (!node) {
    return null;
  }
  const { y: containerVerticalDisplacement = 0 } =
    containerRef.current?.getBoundingClientRect() ?? {};
  const { y, height } = node.getBoundingClientRect();

  return (
    (user?.name && (
      <UIRemoteAvatar
        name={user.name}
        top={y - containerVerticalDisplacement + height / 2}
        backgroundColor={cursor.data.style?._backgroundColor}
      />
    )) ||
    null
  );
};
