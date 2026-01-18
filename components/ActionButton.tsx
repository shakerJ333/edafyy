
import React from 'react';
import { NavItem } from '../types';

interface ActionButtonProps {
  item: NavItem;
  onClick: (item: NavItem) => void;
}

const ActionButton: React.FC<ActionButtonProps> = ({ item, onClick }) => {
  return (
    <button
      onClick={() => onClick(item)}
      aria-label={`عرض ${item.label}`}
      className="group relative flex flex-col items-center justify-center p-8 rounded-3xl transition-all duration-500 hover:scale-[1.03] hover:-translate-y-2 active:scale-95 active:translate-y-1 glass-card shadow-xl hover:shadow-2xl hover:shadow-indigo-500/10 overflow-hidden focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/50 focus-visible:ring-offset-2"
    >
      {/* Background Accent Layer */}
      <div 
        className={`absolute inset-0 opacity-10 group-hover:opacity-25 transition-opacity duration-500 bg-gradient-to-br ${item.color}`}
        aria-hidden="true"
      />

      {/* Light Sweep Animation */}
      <div className="absolute inset-0 translate-x-[-150%] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" aria-hidden="true" />
      
      {/* Icon Container with dynamic scale/rotate */}
      <div 
        className={`relative z-10 p-6 rounded-2xl bg-white shadow-inner mb-6 text-4xl group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300 ease-out`}
      >
        <span role="img" aria-label={item.label}>
          {item.icon}
        </span>
      </div>

      {/* Text Content with color transition */}
      <div className="relative z-10 text-center">
        <h3 className="text-xl font-bold text-slate-800 mb-1 group-hover:text-indigo-700 transition-colors duration-300">
          {item.label}
        </h3>
        <p className="text-sm text-slate-500 font-medium group-hover:text-slate-600 transition-colors">
          عرض الملفات والبيانات
        </p>
      </div>

      {/* Expanded Decorative Corner on hover */}
      <div 
        className={`absolute top-0 right-0 w-16 h-16 -mr-8 -mt-8 rounded-full opacity-20 group-hover:opacity-60 group-hover:scale-[2.5] transition-all duration-700 bg-gradient-to-br ${item.color}`} 
        aria-hidden="true"
      />
    </button>
  );
};

export default ActionButton;
