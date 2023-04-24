import React from 'react';
import { Icons } from '../../Icons';

// import grabIcon from '/Users/abdirahim/Documents/GitHub/decipad/apps/frontend/src/assets/svg/assets/svg/fi-rr-grab.svg';
// import formulaImage from '/Users/abdirahim/Documents/GitHub/decipad/apps/frontend/src/assets/svg/assets/images/formula.svg';
// import tableImage from '/Users/abdirahim/Documents/GitHub/decipad/apps/frontend/src/assets/svg/assets/images/table.svg';

function InstertOptions({ size = null, handleAddBlock }: any) {
  return (
    <div>
      <p className="text-xs opacity-50 mb-2 font-medium">Basic Blocks</p>
      <div className="table-list">
        <div
          className={`table-list__item ${size ? size : ''}`}
          draggable="true"
        >
          <div
            className="flex flex-row items-center gap-3"
            onClick={handleAddBlock}
          >
            <Icons type="formula-lg" />
            <div>
              <p className="text-sm font-medium">Formula</p>
              <p className="text-xs opacity-50">Create a formula</p>
            </div>
          </div>

          {size !== 'sm' && <Icons type="drag" />}
        </div>

        <div
          className={`table-list__item ${size ? size : ''}`}
          draggable="true"
        >
          <div className="flex flex-row items-center gap-3">
            <Icons type="table-lg" />

            <div>
              <p className="text-sm font-medium">Table</p>
              <p className="text-xs opacity-50">Organize data in table</p>
            </div>
          </div>

          {size !== 'sm' && <Icons type="drag" />}
        </div>
      </div>
    </div>
  );
}

export default InstertOptions;
