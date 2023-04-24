import React from 'react';
import { Icons } from '../../Icons';
import './TableList.scss';

// import tableIcon from '../../../../assets/svg/fi-rr-table.svg';
// import grabIcon from '../../../../assets/svg/fi-rr-grab.svg';

function TableList() {
	const TABLES = [{ name: 'Balance sheet' }, { name: 'Income statement' }];

	return (
		<div>
			<p className="text-xs opacity-50 mb-2 font-medium">Tables</p>
			<div className="table-list">
				{TABLES.map((table: any) => (
					<div className="table-list__item" key={table.name} draggable="true">
						<div className="flex flex-row items-center gap-3">
							
							<Icons type="table" />
							<p className='font-medium'>{table.name}</p>
						</div>

						<Icons type="drag" />

					</div>
				))}
			</div>
		</div>
	);
}

export default TableList;
