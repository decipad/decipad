import FormulaList from './FormulaList/FormulaList';
import TableList from './TableList/TableList';

function Modelling({ items, onDragStart, onDragEnd }: any) {
  return (
    <div className="flex flex-col gap-5 fade-up">
      <FormulaList
        items={items}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      />
      <TableList />
    </div>
  );
}

export default Modelling;
