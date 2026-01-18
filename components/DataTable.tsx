
import React, { useState, useEffect, useMemo, useRef, useCallback, useDeferredValue } from 'react';

const REASON_OPTIONS = ["", "شاغر", "لجان", "تخفيف", "بدون راتب"];

const isMonthColumn = (colName: string) => colName.startsWith("شهر") || colName.toLowerCase().includes("month");

const DataRow = React.memo(({ 
  row, 
  columnWidths, 
  columns,
  isExpanded, 
  isSelected,
  onToggle, 
  onSelect,
  onCellChange, 
  onPaste,
  onInsertRow,
  onDeleteRow,
  fontSize,
  fontColor
}: any) => {
  const cellStyle = {
    fontSize: `${fontSize}px`,
    color: fontColor
  };

  return (
    <tr 
      className={`group transition-colors duration-75 ${isExpanded ? 'bg-indigo-50/80' : isSelected ? 'bg-blue-50/50' : 'hover:bg-blue-50/20'}`}
      style={{ contentVisibility: 'auto' } as any}
    >
      <td className="sticky right-0 z-20 bg-inherit border-b border-l border-slate-100 flex items-center justify-center gap-2 h-10 px-3 min-w-[140px] shadow-[2px_0_5px_rgba(0,0,0,0.02)]">
         <input type="checkbox" checked={isSelected} onChange={() => onSelect(row.id)} className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer" />
         <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
           <button onClick={() => onToggle(row.id)} className={`p-1 rounded hover:bg-blue-100 text-blue-500 ${isExpanded ? 'rotate-90' : ''}`}><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg></button>
           <button onClick={() => onInsertRow(row.id)} className="p-1 rounded hover:bg-emerald-100 text-emerald-500"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg></button>
           <button onClick={() => onDeleteRow(row.id)} className="p-1 rounded hover:bg-rose-100 text-rose-500"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
         </div>
         <span className="text-[9px] font-black text-slate-300 ml-1">{row.id}</span>
      </td>

      {columns.slice(1).map((col: string) => {
        const isMonthCol = isMonthColumn(col);
        const width = columnWidths[col] || 110;
        return (
          <td key={col} style={{ width: `${width}px`, minWidth: `${width}px` }} className="p-0 border-b border-l border-slate-100 relative h-10">
            {isMonthCol ? (
              <div className="flex items-center justify-center h-full"><input type="checkbox" checked={row[col] === 'true' || row[col] === '1'} onChange={(e) => onCellChange(row.id, col, e.target.checked.toString())} className="w-4 h-4 rounded border-slate-300 text-blue-600 cursor-pointer" /></div>
            ) : col === "سبب التكليف" ? (
              <select value={row[col] || ''} style={cellStyle} onChange={(e) => onCellChange(row.id, col, e.target.value)} className="w-full h-full px-2 bg-transparent outline-none text-center font-bold appearance-none">
                {REASON_OPTIONS.map(opt => <option key={opt} value={opt}>{opt || "—"}</option>)}
              </select>
            ) : (
              <input type={(col.includes("تاريخ")) ? "date" : "text"} value={row[col] || ''} style={cellStyle} onChange={(e) => onCellChange(row.id, col, e.target.value)} onPaste={(e) => onPaste(e, row.id, columns.indexOf(col))} className="w-full h-full px-2 bg-transparent outline-none text-center font-bold" />
            )}
          </td>
        );
      })}
    </tr>
  );
});

interface DataTableProps {
  specialization: string;
  columns: string[];
  initialRows: any[];
  onRowsChange: (rows: any[]) => void;
  searchQuery?: string;
  columnWidths: Record<string, number>;
  onColumnWidthChange: (newWidths: Record<string, number>) => void;
  onSelectionChange?: (selectedIds: string[]) => void;
  onHeaderRename?: (colName: string) => void;
  onHeaderDelete?: (colName: string) => void;
  fontSize?: number;
  fontColor?: string;
}

const DataTable: React.FC<DataTableProps> = ({ 
  columns, initialRows, onRowsChange, searchQuery = '', columnWidths, onColumnWidthChange, onSelectionChange, onHeaderRename, onHeaderDelete, fontSize = 11, fontColor = '#1e293b'
}) => {
  const [rows, setRows] = useState(initialRows);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const deferredSearch = useDeferredValue(searchQuery.toLowerCase().trim());
  const syncTimer = useRef<any>(null);

  useEffect(() => { setRows(initialRows); }, [initialRows]);

  const commitChanges = useCallback((newRows: any[]) => {
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => onRowsChange(newRows), 150);
  }, [onRowsChange]);

  const handleCellChange = useCallback((rowId: string, colName: string, value: string) => {
    setRows(prev => {
      const updated = prev.map(r => r.id === rowId ? { ...r, [colName]: value } : r);
      commitChanges(updated);
      return updated;
    });
  }, [commitChanges]);

  const handlePaste = useCallback((e: React.ClipboardEvent, startRowId: string, startColIndex: number) => {
    e.preventDefault();
    const data = e.clipboardData.getData('text').split(/\r?\n/).filter(l => l.trim().length > 0);
    setRows(prev => {
      const next = [...prev];
      const startIdx = next.findIndex(r => r.id === startRowId);
      if (startIdx === -1) return prev;
      data.forEach((line, i) => {
        if (startIdx + i < next.length) {
          const cells = line.split('\t');
          const updated = { ...next[startIdx + i] };
          cells.forEach((val, j) => {
            if (startColIndex + j < columns.length) {
              const col = columns[startColIndex + j];
              updated[col] = isMonthColumn(col) ? (['1', 'true', 'checked'].includes(val.toLowerCase()) ? 'true' : 'false') : val.trim();
            }
          });
          next[startIdx + i] = updated;
        }
      });
      commitChanges(next);
      return next;
    });
  }, [columns, commitChanges]);

  const filteredRows = useMemo(() => {
    if (!deferredSearch) return rows;
    return rows.filter(r => (r["الاسم"] || "").toLowerCase().includes(deferredSearch) || (r["الرقم الوطني"] || "").includes(deferredSearch));
  }, [rows, deferredSearch]);

  const onSelect = (id: string) => {
    const next = new Set(selectedRows);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelectedRows(next);
    onSelectionChange?.(Array.from(next));
  };

  return (
    <div className="flex flex-col h-full bg-white relative gpu-accelerated">
      <div className="overflow-auto flex-1 custom-scrollbar">
        <table className="border-separate border-spacing-0 w-max">
          <thead className="sticky top-0 z-30 shadow-sm">
            <tr className="bg-slate-50">
              <th className="sticky right-0 z-40 bg-slate-50 border-b border-l border-slate-200 p-3 w-[140px] text-center">
                 <input type="checkbox" onChange={() => setSelectedRows(selectedRows.size > 0 ? new Set() : new Set(rows.map(r => r.id)))} className="w-4 h-4 rounded border-slate-300" />
              </th>
              {columns.slice(1).map(col => (
                <th key={col} style={{ width: `${columnWidths[col] || 110}px` }} className="p-3 text-[10px] font-black text-slate-500 border-b border-l border-slate-200 uppercase text-center relative group/header">
                  {col}
                  <div className="absolute inset-0 flex items-center justify-end px-2 opacity-0 group-hover/header:opacity-100 transition-opacity pointer-events-none">
                    <button onClick={() => onHeaderRename?.(col)} className="p-1 hover:bg-slate-200 rounded pointer-events-auto"><svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg></button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredRows.map(row => (
              <DataRow key={row.id} row={row} columnWidths={columnWidths} columns={columns} isSelected={selectedRows.has(row.id)} onSelect={onSelect} onCellChange={handleCellChange} onPaste={handlePaste} fontSize={fontSize} fontColor={fontColor} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
