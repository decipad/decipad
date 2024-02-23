import { Avatar, IconButton } from 'libs/ui/src/shared';
import { GetNotebookAnnotationsQuery } from '@decipad/graphql-client';
import { css } from '@emotion/react';
import { Chevron } from 'libs/ui/src/icons';

export type AnnotationArray = NonNullable<
  GetNotebookAnnotationsQuery['getAnnotationsByPadId']
>;

export type Annotation = NonNullable<AnnotationArray[number]>;
type User = Annotation['user'];

const avatarContainerStyles = css(`
  width: 28px;
  height: 28px;
`);

const containerStyles = css`
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  margin: 16px;
`;

const commentCountStyles = css`
  margin-left: 8px;
  color: #333;
`;
const chevronContainerStyles = css`
  grid-column: 3;
  height: 28px;
`;

export const CollapsedView = ({
  collapsed,
  toggleCollapse,
  annotations,
}: {
  collapsed: boolean;
  toggleCollapse: () => void;
  annotations: AnnotationArray;
}) => {
  const users = annotations
    .map((annotation) => annotation?.user)
    .filter<NonNullable<User>>(
      (user): user is NonNullable<User> => user !== null
    )
    .reduce((acc, user) => {
      if (!acc.some((u) => u.id === user.id)) {
        return [user, ...acc];
      }
      return acc;
    }, [] as NonNullable<User>[]);

  return (
    // Using header as a hack to allow first-of-type selector on annotations
    <header
      css={containerStyles}
      style={{
        marginBottom: collapsed ? '16px' : '0',
        cursor: collapsed ? 'pointer' : 'default',
      }}
      onClick={() => {
        if (collapsed) {
          toggleCollapse();
        }
      }}
    >
      {collapsed ? (
        <>
          <div>
            {users.map((user) => (
              <div css={avatarContainerStyles}>
                <Avatar
                  name={user?.username || ''}
                  useSecondLetter={false}
                  imageHash={user?.avatar}
                />
              </div>
            ))}
          </div>
          <div css={commentCountStyles}>
            {annotations.length} comment{annotations.length > 1 ? 's' : ''}
          </div>
        </>
      ) : null}
      <div css={chevronContainerStyles}>
        <IconButton transparent={true} onClick={toggleCollapse}>
          <Chevron type={collapsed ? 'expand' : 'collapse'} />
        </IconButton>
      </div>
    </header>
  );
};
