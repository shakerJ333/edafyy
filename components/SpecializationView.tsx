
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import DataTable from './DataTable';

const SUBJECTS = [
  "اللغة العربية", "اللغة الإنجليزية", "التربية الإسلامية", "الاجتماعيات", 
  "التاريخ", "الجغرافيا", "الرياضيات", "العلوم", "الاحياء", "الكيمياء", 
  "الفيزياء", "علوم الأرض", "الحاسوب", "التربية المهنية", "التربية الرياضية", 
  "التربية الفنية", "معلم صف", "تربية طفل", "الثقافة المالية", "التجميل", "التربية الخاصة"
];

const DEFAULT_COLUMNS = [
  "الرقم", "الاسم", "الرقم الوطني", "اللواء", "المنطقة", "المؤهل العلمي", 
  "التخصص", "دبلوم تأهيل", "علامة الامتحان", "سنة التخرج", "علامة المؤهل", 
  "الحالة الاجتماعية", "رقم الهاتف1", "رقم الهاتف2", "المدرسة", "سبب التكليف", 
  "تاريخ المباشرة", "تاريخ الانفكاك", "قبل عامين", "قبل عام", "أيام العمل", "أيام العمل الكلي"
];

const CORE_COLUMNS = ["الرقم", "الاسم", "الرقم الوطني", "اللواء", "التخصص", "المدرسة", "سبب التكليف"];

const COLORS = [
  { name: 'أسود', value: '#000000' },
  { name: 'داكن', value: '#1e293b' },
  { name: 'أزرق', value: '#2563eb' },
  { name: 'بنفسجي', value: '#7c3aed' },
  { name: 'أخضر', value: '#059669' }
];

const STORAGE_KEY_PREFIX = 'bawabat_qasr_faqqu_v2_';
const FINANCIAL_STORAGE_KEY = 'bawabat_financial_claims_v1_store';
const FONT_SETTINGS_KEY = 'bawabat_font_settings_v1';
const SPEC_COLUMNS_KEY = 'bawabat_spec_columns_v1';

const createInitialRows = (count: number, columns: string[]) => 
  Array.from({ length: count }, (_, i) => ({
    id: String(i + 1),
    ...Object.fromEntries(columns.slice(1).map(col => [col, '']))
  }));

interface SpecializationViewProps {
  title: string;
  color?: string;
  initialSubject?: string;
  initialSearch?: string;
  columnWidths: Record<string, number>;
  onColumnWidthChange: (newWidths: Record<string, number>) => void;
  onBack: () => void;
}

const SpecializationView: React.FC<SpecializationViewProps> = ({ 
  title, color, initialSubject, initialSearch, columnWidths, onColumnWidthChange, onBack 
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject || SUBJECTS[0]);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch || '');
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const [filters, setFilters] = useState({ district: '', area: '', school: '', reason: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(new Date());
  
  // إعدادات الخط
  const [fontSize, setFontSize] = useState<number>(() => {
    const saved = localStorage.getItem(FONT_SETTINGS_KEY);
    return saved ? JSON.parse(saved).size : 11;
  });
  const [fontColor, setFontColor] = useState<string>(() => {
    const saved = localStorage.getItem(FONT_SETTINGS_KEY);
    return saved ? JSON.parse(saved).color : '#1e293b';
  });

  // إعدادات الأعمدة
  const [columns, setColumns] = useState<string[]>(() => {
    const saved = localStorage.getItem(SPEC_COLUMNS_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_COLUMNS;
  });

  const storageKey = `${STORAGE_KEY_PREFIX}${title}`;
  const saveTimeoutRef = useRef<any>(null);
  const isDirtyRef = useRef(false);
  
  const [dataStore, setDataStore] = useState<Record<string, any[]>>(() => {
    const savedData = localStorage.getItem(storageKey);
    if (savedData) {
      try { return JSON.parse(savedData); } catch (e) { console.error(e); }
    }
    return {};
  });

  useEffect(() => {
    localStorage.setItem(SPEC_COLUMNS_KEY, JSON.stringify(columns));
  }, [columns]);

  useEffect(() => {
    localStorage.setItem(FONT_SETTINGS_KEY, JSON.stringify({ size: fontSize, color: fontColor }));
  }, [fontSize, fontColor]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirtyRef.current) {
        localStorage.setItem(storageKey, JSON.stringify(dataStore));
        syncToFinancialClaims(dataStore[selectedSubject] || []);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dataStore, selectedSubject, storageKey]);

  useEffect(() => {
    if (initialSubject) setSelectedSubject(initialSubject);
    if (initialSearch) setSearchQuery(initialSearch);
  }, [initialSubject, initialSearch]);

  const currentRows = useMemo(() => {
    return dataStore[selectedSubject] || createInitialRows(200, columns);
  }, [dataStore, selectedSubject, columns]);

  const syncToFinancialClaims = useCallback((updatedRows: any[]) => {
    const savedFinancial = localStorage.getItem(FINANCIAL_STORAGE_KEY);
    let financialStore: Record<string, any[]> = {};
    if (savedFinancial) {
      try { financialStore = JSON.parse(savedFinancial); } catch (e) {}
    }

    let hasGlobalChanges = false;
    updatedRows.forEach(row => {
      const hasName = row["الاسم"] && row["الاسم"].trim() !== "";
      const hasSchool = row["المدرسة"] && row["المدرسة"].trim() !== "";
      const hasStartDate = row["تاريخ المباشرة"] && row["تاريخ المباشرة"] !== "";
      if (hasName && hasSchool && hasStartDate) {
        const schoolName = row["المدرسة"].trim();
        if (!financialStore[schoolName]) financialStore[schoolName] = Array.from({ length: 50 }, (_, i) => ({ id: String(i + 1) }));
        const schoolData = [...financialStore[schoolName]];
        let existingIndex = schoolData.findIndex(f => (row["الرقم الوطني"] && f["الرقم الوطني"] === row["الرقم الوطني"]) || (f["الاسم"] && f["الاسم"].trim() === row["الاسم"].trim()));
        if (existingIndex === -1) existingIndex = schoolData.findIndex(f => !f["الاسم"] || f["الاسم"].trim() === "");
        if (existingIndex !== -1) {
          const original = JSON.stringify(schoolData[existingIndex]);
          schoolData[existingIndex] = { ...schoolData[existingIndex], "الاسم": row["الاسم"].trim(), "الرقم الوطني": row["الرقم الوطني"], "اللواء": row["اللواء"] || (title.includes("القصر") ? "القصر" : "فقوع"), "التخصص": selectedSubject, "المدرسة": schoolName, "سبب التكليف": row["سبب التكليف"], "تاريخ المباشرة": row["تاريخ المباشرة"], "تاريخ الانفكاك": row["تاريخ الانفكاك"] };
          if (original !== JSON.stringify(schoolData[existingIndex])) { financialStore[schoolName] = schoolData; hasGlobalChanges = true; }
        }
      }
    });
    if (hasGlobalChanges) {
      localStorage.setItem(FINANCIAL_STORAGE_KEY, JSON.stringify(financialStore));
      window.dispatchEvent(new StorageEvent('storage', { key: FINANCIAL_STORAGE_KEY, newValue: JSON.stringify(financialStore) }));
    }
  }, [selectedSubject, title]);

  const performSave = useCallback((data: Record<string, any[]>) => {
    setIsSaving(true);
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      syncToFinancialClaims(data[selectedSubject] || []);
      setLastSaved(new Date());
      isDirtyRef.current = false;
      setTimeout(() => setIsSaving(false), 300);
    } catch (e) {
      console.error(e);
      setIsSaving(false);
    }
  }, [storageKey, selectedSubject, syncToFinancialClaims]);

  const handleDataUpdate = useCallback((newRows: any[]) => {
    isDirtyRef.current = true;
    setDataStore(prev => ({ ...prev, [selectedSubject]: newRows }));
  }, [selectedSubject]);

  useEffect(() => {
    if (!isDirtyRef.current) return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      performSave(dataStore);
    }, 500); 
    return () => clearTimeout(saveTimeoutRef.current);
  }, [dataStore, performSave]);

  const handleAddColumn = () => {
    const colName = prompt("أدخل اسم العمود الجديد:");
    if (colName && colName.trim() !== "") {
      const trimmed = colName.trim();
      if (columns.includes(trimmed)) {
        alert("هذا العمود موجود بالفعل!");
        return;
      }
      setColumns([...columns, trimmed]);
    }
  };

  const handleHeaderRename = (colName: string) => {
    if (CORE_COLUMNS.includes(colName)) {
      alert("لا يمكن تعديل الأعمدة الأساسية.");
      return;
    }
    const newName = prompt(`تعديل عنوان العمود "${colName}" إلى:`, colName);
    if (newName && newName.trim() !== "" && newName.trim() !== colName) {
      const trimmed = newName.trim();
      const updated = columns.map(c => c === colName ? trimmed : c);
      setColumns(updated);
      
      // تحديث البيانات في الـ Store
      setDataStore(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(sub => {
          next[sub] = next[sub].map(row => {
            if (row.hasOwnProperty(colName)) {
              const newRow = { ...row, [trimmed]: row[colName] };
              delete newRow[colName];
              return newRow;
            }
            return row;
          });
        });
        return next;
      });
      isDirtyRef.current = true;
    }
  };

  const handleHeaderDelete = (colName: string) => {
    if (CORE_COLUMNS.includes(colName)) {
      alert("لا يمكن حذف الأعمدة الأساسية.");
      return;
    }
    if (window.confirm(`هل أنت متأكد من حذف عمود "${colName}" وكافة بياناته؟`)) {
      setColumns(columns.filter(c => c !== colName));
      setDataStore(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(sub => {
          next[sub] = next[sub].map(row => {
            const newRow = { ...row };
            delete newRow[colName];
            return newRow;
          });
        });
        return next;
      });
      isDirtyRef.current = true;
    }
  };

  const themeBaseColor = color ? color.split(' ')[0].replace('from-', '') : 'indigo-600';
  const textThemeColor = `text-${themeBaseColor}`;

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] overflow-hidden">
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex flex-col lg:flex-row items-center justify-between shadow-sm z-30 gap-4">
        <div className="flex items-center gap-4 w-full lg:w-auto">
          <button onClick={onBack} className={`p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:${textThemeColor} transition-colors`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          </button>
          <div className="flex flex-col">
            <h2 className="text-lg font-black text-slate-900 leading-tight flex items-center gap-2">
              <span className={`w-2 h-6 rounded-full bg-gradient-to-b ${color || 'from-indigo-500 to-indigo-700'}`}></span>
              {title}
            </h2>
            <div className="flex items-center gap-3">
               <span className={`text-[9px] ${textThemeColor} font-black uppercase tracking-widest`}>تخزين فائق الأمان</span>
               <div className="flex items-center gap-1.5 min-w-[120px]">
                 {isSaving ? (
                   <><span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse"></span><span className="text-[8px] font-bold text-amber-500 uppercase">جاري الحفظ...</span></>
                 ) : (
                   <div className="flex items-center gap-1.5 text-emerald-500">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                     <span className="text-[8px] font-bold uppercase">{lastSaved?.toLocaleTimeString('ar-EG')}</span>
                   </div>
                 )}
               </div>
            </div>
          </div>
        </div>

        {/* أدوات التحكم في العرض */}
        <div className="flex flex-wrap items-center gap-4 bg-slate-50 px-4 py-1.5 rounded-2xl border border-slate-200">
           <div className="flex items-center gap-2">
             <span className="text-[9px] font-black text-slate-400 uppercase">الخط:</span>
             <input 
               type="range" min="9" max="18" value={fontSize}
               onChange={(e) => setFontSize(parseInt(e.target.value))}
               className="w-20 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
             />
             <span className="text-[10px] font-black text-indigo-600 w-6">{fontSize}</span>
           </div>
           
           <div className="flex items-center gap-2">
             <span className="text-[9px] font-black text-slate-400 uppercase">اللون:</span>
             <div className="flex gap-1.5">
               {COLORS.map(c => (
                 <button 
                   key={c.value}
                   onClick={() => setFontColor(c.value)}
                   className={`w-4 h-4 rounded-full border-2 transition-transform hover:scale-125 ${fontColor === c.value ? 'border-white ring-2 ring-indigo-500' : 'border-transparent'}`}
                   style={{ backgroundColor: c.value }}
                 />
               ))}
             </div>
           </div>

           <div className="h-4 w-[1px] bg-slate-300 mx-1"></div>

           <button 
             onClick={handleAddColumn}
             className="flex items-center gap-1.5 text-[10px] font-black bg-white border border-slate-200 px-3 py-1.5 rounded-xl hover:bg-slate-100 text-indigo-600 transition-all shadow-sm"
           >
             <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>
             إضافة عمود
           </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:flex-none lg:w-64">
            <input type="text" placeholder="ابحث..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={`w-full bg-slate-100 border border-slate-200 text-sm font-bold pr-10 pl-4 py-2 rounded-xl focus:bg-white transition-all outline-none`} />
          </div>
          <div className={`flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200 shadow-inner`}>
            <select value={selectedSubject} onChange={(e) => { setSelectedSubject(e.target.value); setFilters({district:'', area:'', school:'', reason:''}); }} className={`bg-transparent ${textThemeColor} font-black py-1 px-3 text-xs outline-none cursor-pointer hover:bg-white/50 rounded-lg transition-all`}>
              {SUBJECTS.map((subject) => ( <option key={subject} value={subject}>{subject}</option> ))}
            </select>
          </div>
        </div>
      </div>

      <main className="flex-1 p-3 overflow-hidden flex flex-col bg-slate-50/50">
        <div className={`flex-1 bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden relative`}>
          <DataTable 
            key={selectedSubject + columns.length} 
            specialization={selectedSubject} 
            columns={columns} 
            initialRows={currentRows} 
            onRowsChange={handleDataUpdate} 
            searchQuery={searchQuery} 
            filters={filters} 
            columnWidths={columnWidths} 
            onColumnWidthChange={onColumnWidthChange} 
            onSelectionChange={setSelectedRowIds} 
            onHeaderRename={handleHeaderRename}
            onHeaderDelete={handleHeaderDelete}
            fontSize={fontSize}
            fontColor={fontColor}
          />
        </div>
      </main>
    </div>
  );
};

export default SpecializationView;
