import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { NutritionData } from '../types';

interface MacroChartProps {
  data: NutritionData;
}

const MacroChart: React.FC<MacroChartProps> = ({ data }) => {
  const chartData = [
    { name: '蛋白质', value: data.protein, color: '#34d399', kcalPerG: 4 }, 
    { name: '脂肪', value: data.fat, color: '#f87171', kcalPerG: 9 },     
    { name: '碳水', value: data.carbs, color: '#60a5fa', kcalPerG: 4 },   
  ];

  // Filter out zero values
  const activeData = chartData.filter(d => d.value > 0);

  if (activeData.length === 0) {
     return (
        <div className="h-48 w-full flex items-center justify-center text-gray-400 text-sm">
           无数据
        </div>
     )
  }

  return (
    <div className="w-full">
      <div className="h-56 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={activeData}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={85}
              paddingAngle={4}
              dataKey="value"
              stroke="none"
            >
              {activeData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: number, name: string) => [`${value}g`, name]}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
            />
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center Text: Calories */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
          <div className="text-xs text-gray-400 uppercase font-bold tracking-wider">Total</div>
          <div className="text-2xl font-extrabold text-gray-800">{data.calories}</div>
          <div className="text-xs text-gray-400">kcal</div>
        </div>
      </div>

      {/* 4 Key Items Grid */}
      <div className="grid grid-cols-2 gap-3 mt-2 px-2">
         <div className="flex flex-col items-center p-2 bg-white rounded-lg border border-gray-100 shadow-sm">
            <span className="text-xs text-gray-400">热量</span>
            <span className="font-bold text-gray-800">{data.calories}</span>
         </div>
         <div className="flex flex-col items-center p-2 bg-blue-50 rounded-lg border border-blue-100">
            <span className="text-xs text-blue-400">碳水</span>
            <span className="font-bold text-blue-700">{data.carbs}g</span>
         </div>
         <div className="flex flex-col items-center p-2 bg-emerald-50 rounded-lg border border-emerald-100">
            <span className="text-xs text-emerald-500">蛋白质</span>
            <span className="font-bold text-emerald-700">{data.protein}g</span>
         </div>
         <div className="flex flex-col items-center p-2 bg-red-50 rounded-lg border border-red-100">
            <span className="text-xs text-red-400">脂肪</span>
            <span className="font-bold text-red-700">{data.fat}g</span>
         </div>
      </div>
    </div>
  );
};

export default MacroChart;