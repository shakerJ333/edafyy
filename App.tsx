
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Region, Gender, NavItem, AppView, IncompleteMonthData } from './types';
import ActionButton from './components/ActionButton';
import AIAssistant from './components/AIAssistant';
import SpecializationView from './components/SpecializationView';
import FinancialClaimsView from './components/FinancialClaimsView';
import FinancialStatusView from './components/FinancialStatusView';

const STORAGE_KEYS = {
  WIDTHS: 'bawabat_column_widths_v1',
  FINANCIAL: 'bawabat_financial_claims_v1_store',
  SPEC_PREFIX: 'bawabat_qasr_faqqu_v2_'
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [selectedItem, setSelectedItem] = useState<NavItem | null>(null);
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.WIDTHS);
    return saved ? JSON.parse(saved) : { "الرقم": 64, "الاسم": 200, "المدرسة": 200 };
  });

  const navItems: NavItem[] = [
    { id: 'qasr-males', label: 'ذكور القصر', region: Region.AL_QASR, gender: Gender.MALE, icon: '🧔', color: 'from-blue-600 via-indigo-600 to-indigo-800' },
    { id: 'qasr-females', label: 'اناث القصر', region: Region.AL_QASR, gender: Gender.FEMALE, icon: '👩', color: 'from-pink-500 via-rose-600 to-rose-700' },
    { id: 'faqqu-males', label: 'ذكور فقوع', region: Region.FAQQU, gender: Gender.MALE, icon: '🧔‍♂️', color: 'from-emerald-500 via-teal-600 to-teal-800' },
    { id: 'faqqu-females', label: 'اناث فقوع', region: Region.FAQQU, gender: Gender.FEMALE, icon: '👩‍💼', color: 'from-amber-500 via-orange-600 to-orange-700' },
    { id: 'financial-claims', label: 'المطالبات المالية', region: Region.AL_QASR, gender: Gender.MALE, icon: '💰', color: 'from-slate-800 via-slate-900 to-black' }
  ];

  const handleActionClick = (item: NavItem) => {
    setSelectedItem(item);
    setCurrentView(item.id === 'financial-claims' ? AppView.FINANCIAL_CLAIMS : AppView.SPECIALIZATION_DETAILS);
  };

  const onColumnWidthChange = (widths: Record<string, number>) => {
    setColumnWidths(widths);
    localStorage.setItem(STORAGE_KEYS.WIDTHS, JSON.stringify(widths));
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Header التوربيني */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-2xl border-b border-slate-200/60 px-8 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-5">
          <div className="w-12 h-12 bg-gradient-to-tr from-blue-600 to-indigo-800 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 rotate-3 hover:rotate-0 transition-transform">
            <span className="text-white text-2xl font-black">ق</span>
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tighter">بوابة الإدارة الذكية</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">نظام التعليم الإضافي المتكامل</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
           <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">الحالة</span>
              <span className="text-xs font-bold text-slate-700 flex items-center gap-2">تخزين فائق السرعة <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/50 animate-pulse"></div></span>
           </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col overflow-hidden relative">
        {currentView === AppView.DASHBOARD ? (
          <main className="flex-1 max-w-7xl mx-auto px-6 py-12 w-full animate-in fade-in zoom-in-95 duration-700">
            <div className="text-center mb-16">
              <h2 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter mb-6 leading-tight">
                ابدأ رحلة <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">الإنجاز الذكي</span>
              </h2>
              <p className="text-slate-500 text-lg md:text-xl font-medium max-w-2xl mx-auto">إدارة بيانات المعلمين والمطالبات المالية بدقة مطلقة وسرعة لا تضاهى.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
              {navItems.map((item) => (
                <ActionButton key={item.id} item={item} onClick={handleActionClick} />
              ))}
            </div>

            <div className="mt-20 p-8 rounded-[3rem] bg-gradient-to-br from-indigo-600 to-blue-800 text-white shadow-2xl relative overflow-hidden group">
               <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
               <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div>
                    <h3 className="text-3xl font-black mb-2 tracking-tight">نظام الحفظ الدائم نشط</h3>
                    <p className="text-blue-100 font-medium opacity-80">البرنامج يحفظ كل حركة تقوم بها تلقائياً، يمكنك إغلاق الجهاز بأمان في أي لحظة.</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                       <div className="text-4xl font-black mb-1">99.9%</div>
                       <div className="text-[10px] font-black uppercase tracking-widest opacity-60">دقة المعالجة</div>
                    </div>
                    <div className="w-[1px] h-12 bg-white/20"></div>
                    <div className="text-center">
                       <div className="text-4xl font-black mb-1">0ms</div>
                       <div className="text-[10px] font-black uppercase tracking-widest opacity-60">زمن التأخير</div>
                    </div>
                  </div>
               </div>
            </div>
          </main>
        ) : (
          <div className="flex-1">
            {currentView === AppView.SPECIALIZATION_DETAILS && selectedItem && (
              <SpecializationView title={selectedItem.label} color={selectedItem.color} columnWidths={columnWidths} onColumnWidthChange={onColumnWidthChange} onBack={() => setCurrentView(AppView.DASHBOARD)} />
            )}
            {currentView === AppView.FINANCIAL_CLAIMS && (
              <FinancialClaimsView columnWidths={columnWidths} onColumnWidthChange={onColumnWidthChange} onBack={() => setCurrentView(AppView.DASHBOARD)} />
            )}
          </div>
        )}
      </div>
      <AIAssistant />
    </div>
  );
};

export default App;
