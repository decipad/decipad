import React from 'react';
import { Icons } from '../../Icons';
import './Integration.scss';

// import grabIcon from '../../../../assets/svg/fi-rr-grab.svg';
// import postgresImage from '../../../../assets/images/postgresql.png';
// import typeformImage from '../../../../assets/images/typeform.png';

function Integration() {
  return (
    <div>
      <p className="text-xs opacity-50 mb-2 font-medium">Integration</p>

      <div className="integration grid grid-cols-2 gap-2">
        <div className="integration__item postgres" draggable="true">
          <div className="flex flex-row justify-between mb-3">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Postgresql_elephant.svg/1200px-Postgresql_elephant.svg.png"
              alt="icon"
              width="20px"
            />
            <Icons type="drag" />
          </div>
          <div>
            <p className="text-xs opacity-50">Name</p>
            <p className="text-sm font-medium">Decipad</p>
          </div>
        </div>

        <div className="integration__item typeform" draggable="true">
          <div className="flex flex-row justify-between mb-3">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Typeform_logo-01.svg/2560px-Typeform_logo-01.svg.png"
              alt="icon"
              width="79px"
            />
            <Icons type="drag" />
          </div>
          <div>
            <p className="text-xs opacity-50">Name</p>
            <p className="text-sm font-medium">New user</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Integration;
