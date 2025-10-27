
import React from 'react';

interface SensorCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit?: string;
  color: 'green' | 'blue' | 'yellow' | 'red' | 'slate';
}

const colorClasses = {
  green: {
    bg: 'bg-emerald-50',
    icon: 'text-emerald-500',
    text: 'text-emerald-800',
  },
  blue: {
    bg: 'bg-sky-50',
    icon: 'text-sky-500',
    text: 'text-sky-800',
  },
  yellow: {
    bg: 'bg-amber-50',
    icon: 'text-amber-500',
    text: 'text-amber-800',
  },
  red: {
    bg: 'bg-red-50',
    icon: 'text-red-500',
    text: 'text-red-800',
  },
  slate: {
      bg: 'bg-slate-100',
      icon: 'text-slate-500',
      text: 'text-slate-800'
  }
};

const SensorCard: React.FC<SensorCardProps> = ({ icon, label, value, unit, color }) => {
  const classes = colorClasses[color];

  return (
    <div className={`p-4 rounded-xl shadow-sm flex flex-col justify-between ${classes.bg}`}>
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-full ${classes.bg}`}>
            <span className={classes.icon}>{icon}</span>
        </div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
      </div>
      <div className="mt-2 text-right">
        <p className={`text-3xl font-bold ${classes.text}`}>
          {value}
          {unit && <span className="text-lg ml-1 font-medium text-slate-400">{unit}</span>}
        </p>
      </div>
    </div>
  );
};

export default SensorCard;
