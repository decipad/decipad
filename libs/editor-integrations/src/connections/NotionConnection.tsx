import { FC, useEffect, useState } from 'react';
import { LoadingIndicator, MenuItem, MenuList } from '@decipad/ui';
import { CaretDown, CaretUp } from 'libs/ui/src/icons';
import { importDatabases } from '@decipad/import';
import { assertInstanceOf } from '@decipad/utils';
import {
  NotionRunner,
  getExternalDataReqUrl,
  getExternalDataUrl,
  getNotionQueryDbLink,
} from '@decipad/notebook-tabs';
import { cssVar } from '@decipad/ui';
import styled from '@emotion/styled';
import { ConnectionProps } from './types';

const DATABASES_CACHE = new Map<string, Array<{ id: string; name: string }>>();

export const Styles = {
  OuterWrapper: styled.div({
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  }),

  Wrapper: styled.div({
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  }),

  Trigger: styled.div({
    display: 'flex',
    justifyContent: 'space-between',
    borderRadius: '6px',
    height: '32px',
    border: `1px solid ${cssVar('borderSubdued')}`,
    padding: '8px',
    svg: { width: '16px', height: '16px' },
  }),

  Link: styled.span({
    ':hover': {
      textDecoration: 'underline',
    },
  }),
};

const NotionPrivateDatabasesSelector: FC<ConnectionProps<'notion'>> = ({
  externalDataId,
  runner,
  onRun,
}) => {
  assertInstanceOf(runner, NotionRunner);
  const [open, setOpen] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    async function getDatabases() {
      setIsFetching(true);

      const hasCachedDatabase = DATABASES_CACHE.has(externalDataId);
      if (hasCachedDatabase) {
        setIsFetching(false);
        return;
      }

      const notionDatabaseResponse = await fetch(
        getExternalDataReqUrl(externalDataId, 'getAllDatabases')
      );

      const notionDatabases = await notionDatabaseResponse.json();
      DATABASES_CACHE.set(externalDataId, importDatabases(notionDatabases));
      setIsFetching(false);
    }

    getDatabases();
  }, [externalDataId]);

  const databases = DATABASES_CACHE.get(externalDataId);

  const getTriggerChildren = () => {
    if (isFetching) {
      return <LoadingIndicator />;
    }

    const databaseName = runner.resourceName;

    if (databaseName == null) {
      return 'Select Database';
    }

    if (databaseName.length === 0) {
      return 'Unnamed Database';
    }

    return databaseName;
  };

  if (databases?.length === 0 && !isFetching) {
    return <p>No databases found.</p>;
  }

  return (
    <MenuList
      root
      dropdown
      open={open}
      onChangeOpen={(o) => {
        if (isFetching) return;
        setOpen(o);
      }}
      trigger={
        <Styles.Trigger>
          {getTriggerChildren()}

          {open ? <CaretUp /> : <CaretDown />}
        </Styles.Trigger>
      }
    >
      {databases?.map((db) => (
        <MenuItem
          key={db.id}
          css={{ minWidth: '240px' }}
          onSelect={() => {
            runner.setResourceName(db.name);
            runner.setOptions({
              runner: {
                notionUrl: getExternalDataUrl(externalDataId, {
                  url: encodeURI(getNotionQueryDbLink(db.id)),
                  method: 'POST',
                }),
              },
            });
            onRun();
          }}
        >
          {db.name.length > 0 ? db.name : 'Unnamed Database'}
        </MenuItem>
      ))}
    </MenuList>
  );
};

export const NotionConnection: FC<ConnectionProps<'notion'>> = (props) => {
  return <NotionPrivateDatabasesSelector {...props} />;
};
