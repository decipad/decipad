import React from 'react';
import ImportDataOptions from './ImportDataOptions/ImportDataOptions';
import InstertOptions from './InsertOptions/InstertOptions';
import ListStyle from '../Style/ListStyle/ListStyle';
import TextStyle from '../Style/TextStyle/TextStyle';

function Insert({ activeBlock }: any) {

	return (
		<div className="flex flex-col gap-5">
			<TextStyle activeBlock={activeBlock} />
			<ListStyle activeBlock={activeBlock}/>
			<InstertOptions />
			<ImportDataOptions />
		</div>
	);
}

export default Insert;
