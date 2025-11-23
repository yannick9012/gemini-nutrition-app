import React from 'react';
import { Plus, Info, Activity, Droplet, Wheat, Scale } from 'lucide-react';
import { NutritionData } from '../types';
import MacroChart from './MacroChart';

interface NutritionResultProps {
  data: NutritionData;
  onAdd: (food: NutritionData) => void;
  onCancel: () => void;
}

const NutritionResult: React.FC<NutritionResultProps> = ({ data, onAdd, onCancel }) => {
  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4">
      {/* Header */}
      <div className="bg-emerald-50 p-6 border-b border-emerald-100 flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{data.name}</h2>
          <p className="text-sm text-emerald-700 font-bold mt-1 flex items-center gap-1">
             <Scale size={16} /> 
             {/* Explicitly show it's total for the input quantity */}
             {data.servingSize ? `${data.servingSize} 的总营养` : '该份食物总营养'}
          </p>
        </div>
        <button 
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
           ✕
        </button>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left: Visuals (Image + Chart) */}
        <div className="flex flex-col gap-6">
           {data.imageUrl && (
             <div className="aspect-square w-full relative rounded-2xl overflow-hidden shadow-md group border border-gray-100">
                <img 
                  src={data.imageUrl} 
                  alt={data.name} 
                  className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
             </div>
           )}
           
           <div className="flex flex-col items-center justify-center bg-gray-50 rounded-2xl p-4">
              <h3 className="text-sm font-semibold text-gray-500 mb-2">宏观营养分布</h3>
              <MacroChart data={data} />
           </div>
        </div>

        {/* Right: Details */}
        <div className="space-y-4">
           <div className="bg-blue-50 p-3 rounded-xl flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><Activity size={18} /></div>
              <div className="flex-1">
                 <div className="text-xs text-gray-500 uppercase tracking-wider">蛋白质 (Total)</div>
                 <div className="font-semibold text-gray-800">{data.protein}g</div>
              </div>
           </div>

           <div className="bg-red-50 p-3 rounded-xl flex items-center gap-3">
              <div className="bg-red-100 p-2 rounded-lg text-red-500"><Droplet size={18} /></div>
              <div className="flex-1">
                 <div className="text-xs text-gray-500 uppercase tracking-wider">脂肪 (Total)</div>
                 <div className="font-semibold text-gray-800">{data.fat}g</div>
              </div>
           </div>

           <div className="bg-yellow-50 p-3 rounded-xl flex items-center gap-3">
              <div className="bg-yellow-100 p-2 rounded-lg text-yellow-600"><Wheat size={18} /></div>
              <div className="flex-1">
                 <div className="text-xs text-gray-500 uppercase tracking-wider">碳水化合物 (Total)</div>
                 <div className="font-semibold text-gray-800">{data.carbs}g</div>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 p-2 rounded-lg text-center">
                 <span className="block text-xs text-gray-400">膳食纤维</span>
                 <span className="block font-medium text-gray-700">{data.fiber}g</span>
              </div>
              <div className="bg-gray-50 p-2 rounded-lg text-center">
                 <span className="block text-xs text-gray-400">糖分</span>
                 <span className="block font-medium text-gray-700">{data.sugar}g</span>
              </div>
           </div>

           <div className="flex items-start gap-2 text-sm text-gray-600 bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
               <Info size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
               <p>{data.description}</p>
            </div>
        </div>
      </div>

      {/* Footer / Action */}
      <div className="p-6 pt-2 border-t border-gray-100 bg-gray-50/50">
         <button 
           onClick={() => onAdd(data)}
           className="w-full py-3.5 px-6 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl font-semibold shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
         >
           <Plus size={20} />
           加入今日摄入表
         </button>
      </div>
    </div>
  );
};

export default NutritionResult;