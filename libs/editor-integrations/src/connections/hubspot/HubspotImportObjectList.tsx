import { MenuItem, MenuList } from '@decipad/ui';
import { CaretDown, CaretUp } from 'libs/ui/src/icons';
import React from 'react';
import { FC, useEffect, useState } from 'react';
import { ConnectionProps } from '../types';
import { Styles } from './styles';
import { hubspotObjectList } from './types';

export const HubspotImportObjectList: FC<ConnectionProps> = ({
  externalData: _externalData,
  runner,
  onRun,
}) => {
  // if (_externalData == null) {
  //   throw new Error('Checked in comp above');
  // }
  //const externalData = _externalData as ExternalDataSourceFragmentFragment;

  const [open, setOpen] = useState(false);
  //const [isFetching, setIsFetching] = useState(false);

  // useEffect(() => {
  //   async function getDatabases() {
  //     setIsFetching(true);

  //     const hasCachedDatabase = DATABASES_CACHE.has(externalData.id);
  //     if (hasCachedDatabase) {
  //       setIsFetching(false);
  //       return;
  //     }

  //     const notionDatabaseResponse = await fetch(
  //       getExternalDataReqUrl(externalData.id, 'getAllDatabases')
  //     );

  //     const notionDatabases = await notionDatabaseResponse.json();
  //     DATABASES_CACHE.set(externalData.id, importDatabases(notionDatabases));
  //     setIsFetching(false);
  //   }

  //   getDatabases();
  // }, [externalData.id]);

  //const databases = DATABASES_CACHE.get(externalData.id);

  // const getTriggerChildren = () => {
  //   if (isFetching) {
  //     return <LoadingIndicator />;
  //   }

  //   const databaseName = runner.getSubId();

  //   if (databaseName == null) {
  //     return 'Select Database';
  //   }

  //   if (databaseName.name.length === 0) {
  //     return 'Unnamed Database';
  //   }

  //   return databaseName.name;
  // };

  return (
    <MenuList
      root
      dropdown
      open={open}
      onChangeOpen={(o) => {
        // if (isFetching) return;
        setOpen(o);
      }}
      trigger={
        <Styles.Trigger>
          {'Choose object'}

          {open ? <CaretUp /> : <CaretDown />}
        </Styles.Trigger>
      }
    >
      {Object.keys(hubspotObjectList).map((category) => {
        const categoryKey = category as keyof typeof hubspotObjectList;

        return (
          <React.Fragment key={categoryKey}>
            <Styles.Category>
              {categoryKey !== 'default' &&
                categoryKey.charAt(0).toUpperCase() + categoryKey.slice(1)}
            </Styles.Category>
            {hubspotObjectList[categoryKey].map((obj) => (
              <MenuItem
                key={Object.keys(obj)[0]}
                css={{ minWidth: '240px' }}
                onSelect={() => {
                  // runner.setSubId(db);
                  // runner.setUrl(
                  //   getExternalDataUrl(externalData.id, {
                  //     url: encodeURI(getNotionQueryDbLink(db.id)),
                  //     method: 'POST',
                  //   })
                  // );
                  // onRun();
                }}
              >
                {Object.values(obj)[0]}
                {/* {objectList.default.length > 0 ? db.name : 'Unnamed Database'} */}
              </MenuItem>
            ))}
          </React.Fragment>
        );
      })}
    </MenuList>
  );
};
