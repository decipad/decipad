import React from 'react';
import { Icons } from '../../Icons';

// import grabIcon from './Users/abdirahim/Documents/GitHub/decipad/apps/frontend/src/assets/svg/assets/svg/fi-rr-grab.svg';
// import csvIcon from '/Users/abdirahim/Documents/GitHub/decipad/apps/frontend/src/assets/svg/fi-rr-csv.svg';
// import gsheetIcon from '/Users/abdirahim/Documents/GitHub/decipad/apps/frontend/src/assets/svg/fi-rr-gsheet.svg';
// import excelIcon from '/Users/abdirahim/Documents/GitHub/decipad/apps/frontend/src/assets/svg/fi-rr-excel.svg';
// import postgresIcon from '/Users/abdirahim/Documents/GitHub/decipad/apps/frontend/src/assets/svg/fi-rr-postgres.svg';

function ImportDataOptions({ size = null }: any) {
	const TABLES = [
		{ name: 'CSV', icon: 'csv' },
		{ name: 'Google Sheet', icon: 'csv' },
		{ name: 'Excel', icon: 'csv' },
		{ name: 'Postgres Database', icon: 'csv' },
	];

	return (
		<div>
			<p className="text-xs opacity-50 mb-2 font-medium">Import data</p>
			<div className="table-list">
				{TABLES.map((table: any) => (
					<div className={`table-list__item ${size ? size : ''}`} key={table.name} draggable="true">
						<div className="flex flex-row items-center gap-3">
							<Icons type={table.icon} />
							<p className="text-sm font-medium">{table.name}</p>
						</div>

						{size !== 'sm' && <Icons type="drag" />}
					</div>
				))}
			</div>
		</div>
	);
}

export default ImportDataOptions;
