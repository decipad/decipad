import { MenuItem, MenuList } from '@decipad/ui';
import { CaretDown, CaretUp, MagnifyingGlass } from 'libs/ui/src/icons';
import React from 'react';
import { FC, useEffect, useState } from 'react';
import { ConnectionProps } from '../types';
import { Styles } from './styles';
import { HubspotCategory, hubspotObjectList, HubspotObject } from './types';

export const HubspotImportObjectList: FC<ConnectionProps> = ({
  externalData: _externalData,
  runner,
  onRun,
}) => {
  // if (_externalData == null) {
  //   throw new Error('Checked in comp above');
  // }
  //const externalData = _externalData as ExternalDataSourceFragmentFragment;

  //const [open, setOpen] = useState(false);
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

  // const filteredValues = flatten(values(hubspotObjectList));

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const filteredHubspotObjectList = Object.keys(hubspotObjectList).reduce<
    Partial<Record<HubspotCategory, HubspotObject[]>>
  >((acc, category) => {
    const categoryKey = category as HubspotCategory;
    const filteredItems = hubspotObjectList[categoryKey].filter((obj) =>
      obj.name.toLowerCase().includes(search.toLowerCase())
    );
    if (filteredItems.length > 0) {
      acc[categoryKey] = filteredItems;
    }
    return acc;
  }, {});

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
      {/* <MenuItem
          css={{
            padding: '8px',
            pointerEvents: 'none',
            border: '1px solid gray',
          }}
        > */}
      <Styles.SearchBoxWrapper>
        <MagnifyingGlass />
        <Styles.SearchBox
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search"
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) =>
            e.stopPropagation()
          }
        />
      </Styles.SearchBoxWrapper>

      {Object.keys(filteredHubspotObjectList).map((category) => {
        const categoryKey = category as HubspotCategory;

        return (
          <React.Fragment key={categoryKey}>
            <Styles.Category>
              {categoryKey !== 'default' &&
                categoryKey.charAt(0).toUpperCase() + categoryKey.slice(1)}
            </Styles.Category>
            {filteredHubspotObjectList[categoryKey]?.map(
              (obj: HubspotObject) => (
                <MenuItem
                  key={obj.id}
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
                  {obj.name}
                  {/* {objectList.default.length > 0 ? db.name : 'Unnamed Database'} */}
                </MenuItem>
              )
            )}
          </React.Fragment>
        );
      })}
    </MenuList>
  );
};
