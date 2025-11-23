
import React, { useState } from 'react';
import { X, ChefHat, Plus, Trash2, Flame, Loader2 } from 'lucide-react';
import { NutritionData } from '../types';
import { analyzeCompositeDish } from '../services/geminiService';

interface CompositeDishBuilderProps {
  initialIngredients: { name: string; amount: string; unit: string }[];
  onClose: () => void;
  onAnalyze: (data: NutritionData) => void;
}

const COOKING_METHODS = [
  { id: 'stir_fry', name: '炒 (Stir-fry)', icon: '🍳' },
  { id: 'boil', name: '水煮 (Boil/Poach)', icon: '🥘' },
  { id: 'steam', name: '清蒸 (Steam)', icon: '🥟' },
  { id: 'pan_fry', name: '煎 (Pan-fry)', icon: '🥓' },
  { id: 'deep_fry', name: '油炸 (Deep-fry)', icon: '🍟' },
  { id: 'stew', name: '炖/焖 (Stew)', icon: '🍲' },
  { id: 'salad', name: '凉拌/生食 (Raw/Salad)', icon: '🥗' },
  { id: 'roast', name: '烤 (Roast/Bake)', icon: '🍗' },
];

const UNIT_OPTIONS = ['g', 'ml', '份', '个', '勺', '杯', '片', '碗'];

const CompositeDishBuilder: React.FC<CompositeDishBuilderProps> = ({ initialIngredients, onClose, onAnalyze }) => {
  const [ingredients, setIngredients] = useState<{ id: number; name: string; amount: string; unit: string }[]>(
    initialIngredients.length > 0 
    ? initialIngredients.map((i, index) => ({ id: index, name: i.name.trim(), amount: i.amount, unit: i.unit }))
    : [{ id: Date.now(), name: '', amount: '', unit: 'g' }]
  );
  const [method, setMethod] = useState(COOKING_METHODS[0].name);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addIngredient = () => {
    setIngredients([...ingredients, { id: Date.now(), name: '', amount: '', unit: 'g' }]);
  };

  const removeIngredient = (id: number) => {
    setIngredients(ingredients.filter(i => i.id !== id));
  };

  const updateIngredient = (id: number, field: 'name' | 'amount' | 'unit', value: string) => {
    setIngredients(ingredients.map(i => (i.id === id ? { ...i, [field]: value } : i)));
  };

  const handleAnalyze = async () => {
    // Validation
    const validIngredients = ingredients.filter(i => i.name.trim() !== '' && i.amount !== '' && Number(i.amount) > 0);
    if (validIngredients.length === 0) {
      setError("请至少输入一种食材及其数量。");
      return;
    }
    
    setLoading(true);
    setError(null);

    try {
      // Format for API
      const formattedIngredients = validIngredients.map(i => ({
        name: i.name,
        amount: Number(i.amount),
        unit: i.unit
      }));

      const result = await analyzeCompositeDish(formattedIngredients, method);
      onAnalyze(result);
    } catch (err) {
      setError("分析失败，请重试。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-emerald-600 p-5 flex justify-between items-center text-white">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-xl">
              <ChefHat size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">组合菜肴工坊</h2>
              <p className="text-emerald-100 text-sm">精确计算多食材组合的营养</p>
            </div>
          </div>
          <button onClick={onClose} className="text-emerald-100 hover:text-white hover:bg-emerald-500/50 p-2 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
          
          {/* Ingredients List */}
          <div className="space-y-4 mb-8">
            <div className="flex justify-between items-center mb-2">
               <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                  <span className="w-2 h-5 bg-emerald-500 rounded-full inline-block"></span>
                  食材清单
               </label>
               <button 
                 onClick={addIngredient}
                 className="text-emerald-600 text-xs font-bold flex items-center gap-1 hover:bg-emerald-50 px-2 py-1 rounded-lg transition-colors"
               >
                 <Plus size={14} /> 添加食材
               </button>
            </div>
            
            {ingredients.map((ing, index) => (
              <div key={ing.id} className="flex items-center gap-2 animate-in slide-in-from-left-2 duration-300" style={{ animationDelay: `${index * 50}ms` }}>
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-sm shrink-0">
                  {index + 1}
                </div>
                <input
                  type="text"
                  placeholder="食材名称 (如: 鸡胸肉)"
                  value={ing.name}
                  onChange={(e) => updateIngredient(ing.id, 'name', e.target.value)}
                  className="flex-1 p-3 bg-white border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none font-medium text-gray-800 placeholder-gray-300 transition-all min-w-0"
                />
                <div className="w-20 shrink-0">
                   <input
                    type="number"
                    placeholder="数量"
                    min="0"
                    value={ing.amount === '0' ? '' : ing.amount}
                    onChange={(e) => updateIngredient(ing.id, 'amount', e.target.value)}
                    className="w-full p-3 bg-white border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none font-medium text-gray-800 text-center placeholder-gray-300 transition-all"
                  />
                </div>
                <div className="w-20 shrink-0">
                  <select 
                     className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-emerald-500 outline-none font-medium text-gray-700 text-center appearance-none cursor-pointer"
                     value={ing.unit}
                     onChange={(e) => updateIngredient(ing.id, 'unit', e.target.value)}
                  >
                     {UNIT_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>

                {ingredients.length > 1 && (
                  <button 
                    onClick={() => removeIngredient(ing.id)}
                    className="p-3 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all shrink-0"
                  >
                    <Trash2 size={20} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Cooking Method */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <span className="w-2 h-5 bg-orange-500 rounded-full inline-block"></span>
                烹饪方式
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
               {COOKING_METHODS.map((m) => (
                 <button
                   key={m.id}
                   onClick={() => setMethod(m.name)}
                   className={`p-3 rounded-xl border-2 text-sm font-medium flex flex-col items-center gap-1 transition-all ${
                     method === m.name 
                     ? 'border-orange-500 bg-orange-50 text-orange-700' 
                     : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-orange-200 hover:bg-white'
                   }`}
                 >
                    <span className="text-xl">{m.icon}</span>
                    {m.name.split(' ')[0]}
                 </button>
               ))}
            </div>
          </div>

          {error && (
             <div className="mt-6 p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 flex items-center gap-2">
                <span className="block w-1.5 h-1.5 rounded-full bg-red-500"></span>
                {error}
             </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-gray-100 bg-gray-50 flex gap-3">
           <button 
             onClick={onClose}
             className="flex-1 py-3.5 font-bold text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-xl transition-all"
           >
             取消
           </button>
           <button 
             onClick={handleAnalyze}
             disabled={loading}
             className="flex-[2] py-3.5 bg-gray-900 hover:bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-gray-200 flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
           >
             {loading ? <Loader2 className="animate-spin" /> : <Flame size={20} />}
             {loading ? 'AI 正在计算...' : '生成组合营养分析'}
           </button>
        </div>

      </div>
    </div>
  );
};

export default CompositeDishBuilder;
