
import React from 'react';
import { IncompleteMonthData } from '../types';

interface FinancialStatusViewProps {
  incompleteMonths: IncompleteMonthData[];
  onBack: () => void;
}

const FinancialStatusView: React.FC<FinancialStatusViewProps> = ({ incompleteMonths, onBack }) => {
  return (
    <div className="flex flex-col h-[calc(100vh-80px)] bg-slate-50 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-5 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-5">
          <button 
            onClick={onBack} 
            className="p-2.5 hover:bg-slate-100 rounded-2xl text-slate-400 hover:text-rose-600 transition-all active:scale-95 border border-transparent hover:border-rose-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tighter">مركز الرقابة والتقارير الذكية</h2>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-0.5">متابعة دقة المطالبات المالية وحالة التسليم</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-200">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black text-slate-400 uppercase">حالة الرقابة</span>
            <span className={`text-xs font-black ${incompleteMonths.length > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
              {incompleteMonths.length > 0 ? 'تنبيهات نشطة' : 'النظام مكتمل'}
            </span>
          </div>
          <div className={`w-3 h-3 rounded-full ${incompleteMonths.length > 0 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500 shadow-lg shadow-emerald-200'}`}></div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-6xl mx-auto">
          {incompleteMonths.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {incompleteMonths.map((data, index) => (
                <div 
                  key={data.month} 
                  className="bg-white rounded-[2.5rem] p-7 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col relative overflow-hidden group hover:shadow-2xl hover:shadow-rose-500/10 transition-all duration-500"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {/* Background Decoration */}
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-rose-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700"></div>
                  
                  <div className="relative z-10 flex justify-between items-center mb-6">
                    <div className="bg-rose-600 text-white px-5 py-1.5 rounded-2xl text-sm font-black shadow-lg shadow-rose-200">
                      {data.month}
                    </div>
                    <div className="text-rose-600 bg-rose-50 px-3 py-1 rounded-xl text-[10px] font-black border border-rose-100 uppercase">
                      نقص البيانات
                    </div>
                  </div>

                  <h3 className="relative z-10 text-slate-800 font-bold mb-4 flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-rose-500" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10.394 2.827a1 1 0 00-1.788 0L2.606 14.71a1 1 0 001.17 1.408l5-1.428a1 1 0 00.725-.962V11a1 1 0 112 0v2.32a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-5.976-11.892z" />
                    </svg>
                    المدارس المتأخرة ({data.schools.length})
                  </h3>

                  <div className="relative z-10 flex-1 space-y-2 max-h-64 overflow-y-auto custom-scrollbar pr-2">
                    {data.schools.map((school, idx) => (
                      <div 
                        key={idx} 
                        className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-[11px] font-black text-slate-700 group/item hover:bg-rose-50 hover:border-rose-100 transition-colors"
                      >
                        <span className="w-5 h-5 bg-white rounded-lg flex items-center justify-center text-[10px] text-slate-400 group-hover/item:text-rose-500 border border-slate-100 shadow-sm">
                          {idx + 1}
                        </span>
                        {school}
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 pt-6 border-t border-slate-100 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                    <span>آخر فحص: منذ قليل</span>
                    <span className="text-rose-400">يرجى المتابعة</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-[3rem] p-20 flex flex-col items-center justify-center text-center shadow-2xl shadow-slate-200/50 border border-slate-100 animate-in zoom-in duration-700">
              <div className="w-32 h-32 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-[2.5rem] flex items-center justify-center text-white text-5xl shadow-2xl shadow-emerald-200 mb-8 rotate-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tighter">جميع التقارير مكتملة!</h3>
              <p className="text-slate-500 text-lg font-medium max-w-md">
                لقد قام محرك الرقابة الذكي بفحص كافة جداول المدارس، ولم يتم رصد أي نقص في المطالبات المالية لجميع الشهور.
              </p>
              <button 
                onClick={onBack}
                className="mt-10 bg-slate-900 text-white px-10 py-4 rounded-3xl font-black text-sm shadow-xl hover:bg-slate-800 transition-all active:scale-95"
              >
                العودة للوحة القيادة
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FinancialStatusView;
