import React from 'react';
import {
  CATEGORY_ICONS,
  DEFAULT_CATEGORY_ICON,
} from '../utils/categoryIcons';

const CategoryIconPicker = ({ value, onChange, compact = false }) => {
  const selected = value && CATEGORY_ICONS[value] ? value : DEFAULT_CATEGORY_ICON;

  return (
    <div className={compact ? 'space-y-2' : 'space-y-3'}>
      {!compact && (
        <p className="text-xs font-bold text-slate-500">اختر أيقونة الفئة</p>
      )}
      <div
        className={`grid gap-2 ${
          compact ? 'grid-cols-8' : 'grid-cols-4 sm:grid-cols-8'
        }`}
      >
        {Object.entries(CATEGORY_ICONS).map(([key, { Icon, label }]) => {
          const isActive = selected === key;
          return (
            <button
              key={key}
              type="button"
              title={label}
              onClick={() => onChange(key)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-2 transition-all ${
                isActive
                  ? 'border-primary-500 bg-primary-500/15 text-primary-400 ring-2 ring-primary-500/30'
                  : 'border-slate-800 bg-slate-900/40 text-slate-500 hover:border-slate-600 hover:text-slate-300'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!compact && (
                <span className="text-[9px] font-semibold leading-tight text-center line-clamp-1">
                  {label}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryIconPicker;
