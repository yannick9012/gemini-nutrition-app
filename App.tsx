
import React, { useState, useCallback, useEffect } from 'react';
import { Search, Loader2, Leaf, ChefHat, ArrowRight, Plus, Trash2, UtensilsCrossed, LogIn } from 'lucide-react';
import { analyzeFood, generateFoodImage } from './services/geminiService';
import { NutritionData, FoodLogEntry, UserProfile } from './types';
import NutritionResult from './components/NutritionResult';
import DailyLog from './components/DailyLog';
import TDEEForm from './components/TDEEForm';
import CompositeDishBuilder from './components/CompositeDishBuilder';

interface InputRow {
  id: number;
  value: string;
  quantity: string;
  unit: string;
}

const UNIT_OPTIONS = ['g', 'ml', '份', '个', '勺', '杯', '片', '碗'];

// Safe environment variable access
const getEnvApiKey = () => {
  try {
    return process.env.API_KEY;
  } catch (e) {
    return undefined;
  }
};

// Login Screen Component
const LoginScreen = ({ onLogin }: { onLogin: () => void }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConnect = async () => {
    setLoading(true);
    setError(null);
    try {
      // Open the platform's API Key selection dialog
      if (window.aistudio && window.aistudio.openSelectKey) {
        await window.aistudio.openSelectKey();
        onLogin();
      } else {
        // Fallback for local dev or missing environment (e.g. iOS PWA)
        // We attempt to check for the key, but on some mobile browsers the check might fail 
        // even if the environment is set up correctly for the service calls.
        // We allow the user to proceed; if the key is truly missing, the service will throw a specific error later.
        const key = getEnvApiKey();
        if (key) {
           onLogin();
        } else {
           // Allow proceeding to UI even if detection fails here, to avoid blocking iOS PWA usage
           onLogin();
        }
      }
    } catch (e) {
      console.error(e);
      setError("认证失败，请重试。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-br from-emerald-50 to-white">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 text-center border border-emerald-100 animate-in fade-in zoom-in-95 duration-500">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-600 shadow-inner">
          <Leaf size={40} />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">NutriScan AI</h1>
        <p className="text-gray-500 mb-8">您的个人智能营养助手</p>
        
        <div className="space-y-4">
          <button 
            onClick={handleConnect}
            disabled={loading}
            className="w-full py-4 bg-gray-900 hover:bg-emerald-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
          >
             {loading ? (
               <Loader2 className="animate-spin" size={20} />
             ) : (
               <LogIn size={20} />
             )}
             {loading ? "正在连接..." : "登录并连接 AI 服务"}
          </button>
          <p className="text-xs text-gray-400 px-4">
            需要连接 Gemini API 以提供智能食物分析功能。
          </p>
        </div>
        {error && (
          <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  const [hasApiKey, setHasApiKey] = useState(false);
  const [checkingKey, setCheckingKey] = useState(true);

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  
  // Multi-row input state
  const [inputRows, setInputRows] = useState<InputRow[]>([
    { id: Date.now(), value: '', quantity: '100', unit: 'g' }
  ]);

  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [searchOptions, setSearchOptions] = useState<NutritionData[] | null>(null);
  const [selectedFood, setSelectedFood] = useState<NutritionData | null>(null);
  
  const [showBuilder, setShowBuilder] = useState(false);
  const [builderIngredients, setBuilderIngredients] = useState<InputRow[]>([]);

  const [foodLogs, setFoodLogs] = useState<FoodLogEntry[]>([]);

  // Check API Key on Mount
  useEffect(() => {
    const checkKey = async () => {
      try {
        if (window.aistudio && window.aistudio.hasSelectedApiKey) {
          const hasKey = await window.aistudio.hasSelectedApiKey();
          setHasApiKey(hasKey);
        } else {
           // In dev/other environments without the wrapper, check if key is present via env
           const key = getEnvApiKey();
           if (key) {
              setHasApiKey(true);
           } else {
              setHasApiKey(false); 
           }
        }
      } catch (e) {
        setHasApiKey(false);
      }
      setCheckingKey(false);
    };
    checkKey();
  }, []);

  // Input Handlers
  const handleInputChange = (id: number, field: keyof InputRow, newValue: string) => {
    setInputRows(prev => prev.map(row => row.id === id ? { ...row, [field]: newValue } : row));
  };

  const handleAddRow = () => {
    setInputRows(prev => [...prev, { id: Date.now(), value: '', quantity: '100', unit: 'g' }]);
  };

  const handleRemoveRow = (id: number) => {
    if (inputRows.length > 1) {
      setInputRows(prev => prev.filter(row => row.id !== id));
    } else {
      setInputRows([{ id: Date.now(), value: '', quantity: '100', unit: 'g' }]); // Reset if last one
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validRows = inputRows.filter(r => r.value.trim().length > 0);
    if (validRows.length === 0) return;

    // Logic Branching
    if (validRows.length > 1) {
      // Multiple items -> Open Builder
      setBuilderIngredients(validRows);
      setShowBuilder(true);
      return;
    }

    // Single item -> Standard Search
    const row = validRows[0];
    const quantity = parseFloat(row.quantity) || 100;

    setLoading(true);
    setError(null);
    setSearchOptions(null);
    setSelectedFood(null);

    try {
      const results = await analyzeFood(row.value, quantity, row.unit);
      
      if (results && results.length > 0) {
        setSearchOptions(results);
        if (results.length === 1) {
           handleSelectOption(results[0]);
        }
      } else {
        setError("未找到相关食物，请尝试其他名称。");
      }
    } catch (err: any) {
      setError(err.message || "无法获取该食物的营养信息，请尝试更具体的名称。");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = async (food: NutritionData) => {
    setSelectedFood(food);
    setSearchOptions(null); 
    triggerImageGeneration(food.name);
  };

  const handleCustomDishAnalyzed = (food: NutritionData) => {
    setShowBuilder(false);
    setSelectedFood(food);
    // Clear inputs after successful composite analysis
    setInputRows([{ id: Date.now(), value: '', quantity: '100', unit: 'g' }]);
    triggerImageGeneration(food.name);
  };

  const triggerImageGeneration = async (name: string) => {
    setImageLoading(true);
    try {
       const imageUrl = await generateFoodImage(name);
       if (imageUrl) {
          setSelectedFood(prev => prev ? { ...prev, imageUrl } : null);
       }
    } catch (e) {
       console.error("Image gen failed");
    } finally {
       setImageLoading(false);
    }
  };

  const addToLog = useCallback((food: NutritionData) => {
    const newEntry: FoodLogEntry = {
      ...food,
      id: Date.now().toString(),
      timestamp: Date.now(),
    };
    setFoodLogs(prev => [newEntry, ...prev]);
    setSelectedFood(null);
    setInputRows([{ id: Date.now(), value: '', quantity: '100', unit: 'g' }]); // Reset inputs
  }, []);

  const removeFromLog = useCallback((id: string) => {
    setFoodLogs(prev => prev.filter(item => item.id !== id));
  }, []);

  const hasMultipleInputs = inputRows.filter(r => r.value.trim().length > 0).length > 1;

  if (checkingKey) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-emerald-50">
         <Loader2 className="animate-spin text-emerald-500" size={32} />
      </div>
    )
  }

  if (!hasApiKey) {
    return <LoginScreen onLogin={() => setHasApiKey(true)} />;
  }

  return (
    <div className="min-h-screen pb-12 px-4 md:px-6 pt-6 max-w-4xl mx-auto font-sans">
      {!userProfile && (
        <TDEEForm onComplete={setUserProfile} />
      )}

      {showBuilder && (
        <CompositeDishBuilder 
           initialIngredients={builderIngredients.map(r => ({name: r.value, amount: r.quantity, unit: r.unit}))}
           onClose={() => setShowBuilder(false)}
           onAnalyze={handleCustomDishAnalyzed}
        />
      )}

      {/* Header */}
      <header className="flex flex-col items-center mb-8 mt-4">
        <div className="bg-emerald-100 p-3 rounded-2xl mb-4 text-emerald-600 shadow-inner">
          <Leaf size={32} strokeWidth={2.5} />
        </div>
        <h1 className="text-4xl font-bold text-gray-800 tracking-tight mb-2 text-center">
          NutriScan <span className="text-emerald-500">AI</span>
        </h1>
        <p className="text-gray-500 text-center max-w-md">
          输入食物名称、数量和单位，或点击 <span className="inline-block bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded text-xs font-bold">+</span> 组合多项食材。
        </p>
      </header>

      {/* Search Section */}
      <section className="mb-12 relative z-10 max-w-2xl mx-auto">
        <form onSubmit={handleSearch} className="space-y-3">
          {inputRows.map((row, index) => (
            <div key={row.id} className="relative flex gap-2 animate-in slide-in-from-bottom-2 duration-300">
              {/* Row Index / Icon */}
              <div className="flex flex-col justify-center items-center gap-1">
                  {index === 0 ? (
                      <Search className="h-5 w-5 text-emerald-500 mb-1" />
                  ) : (
                      <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold mb-1">
                          {index + 1}
                      </div>
                  )}
              </div>

              {/* Main Name Input */}
              <div className="flex-1">
                 <input
                   type="text"
                   className="w-full px-4 py-3 text-lg bg-white border-2 border-emerald-100 text-gray-900 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 transition-all shadow-sm placeholder-gray-400 font-medium"
                   placeholder="食物名称 (如: 鸡胸肉)"
                   value={row.value}
                   onChange={(e) => handleInputChange(row.id, 'value', e.target.value)}
                   autoFocus={index > 0} 
                 />
              </div>

              {/* Quantity Input */}
              <div className="w-24 shrink-0">
                  <input
                    type="number"
                    min="0"
                    className="w-full px-3 py-3 text-lg bg-white border-2 border-emerald-100 text-gray-900 rounded-xl focus:outline-none focus:border-emerald-500 transition-all shadow-sm text-center font-bold"
                    value={row.quantity === '0' ? '' : row.quantity}
                    onChange={(e) => handleInputChange(row.id, 'quantity', e.target.value)}
                  />
              </div>

              {/* Unit Selector */}
              <div className="w-20 shrink-0 relative">
                  <select 
                     className="w-full h-full px-2 py-3 bg-gray-50 border-2 border-gray-200 text-gray-700 rounded-xl focus:outline-none focus:border-gray-400 font-medium appearance-none text-center cursor-pointer"
                     value={row.unit}
                     onChange={(e) => handleInputChange(row.id, 'unit', e.target.value)}
                  >
                     {UNIT_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
              </div>
              
              {/* Action Buttons for Row */}
              <div className="flex gap-1 shrink-0">
                 {index === inputRows.length - 1 && (
                    <button
                      type="button"
                      onClick={handleAddRow}
                      className="w-12 bg-emerald-50 border-2 border-emerald-100 text-emerald-600 rounded-xl hover:bg-emerald-100 hover:border-emerald-300 transition-all flex items-center justify-center shadow-sm"
                      title="添加食材"
                    >
                       <Plus size={20} />
                    </button>
                 )}
                 {inputRows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(row.id)}
                      className="w-12 bg-white border-2 border-gray-100 text-gray-400 rounded-xl hover:bg-red-50 hover:border-red-100 hover:text-red-500 transition-all flex items-center justify-center shadow-sm"
                      title="删除此行"
                    >
                       <Trash2 size={18} />
                    </button>
                 )}
              </div>
            </div>
          ))}

          {/* Main Submit Button */}
          <button
            type="submit"
            disabled={loading || inputRows.every(r => !r.value.trim())}
            className="w-full py-4 mt-2 bg-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-emerald-600 disabled:bg-gray-200 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-3 shadow-lg"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={22} />
                <span>AI 分析中...</span>
              </>
            ) : hasMultipleInputs ? (
              <>
                <UtensilsCrossed size={22} />
                <span>组合菜肴并下一步</span>
              </>
            ) : (
              <>
                <Search size={22} />
                <span>分析食物</span>
              </>
            )}
          </button>
        </form>
        
        {error && (
          <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-sm text-center animate-in fade-in">
            {error}
          </div>
        )}
      </section>

      {/* Main Content Area */}
      <div className="grid gap-8">
        
        {/* Selection Grid */}
        {searchOptions && searchOptions.length > 0 && (
          <section className="animate-in slide-in-from-bottom-4 fade-in duration-500">
            <div className="flex items-center gap-2 mb-4 text-gray-700">
               <ChefHat className="text-emerald-500" size={20} />
               <h2 className="font-bold text-lg">请选择具体的烹饪方式</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
               {searchOptions.map((option, idx) => (
                  <button 
                    key={idx}
                    onClick={() => handleSelectOption(option)}
                    className="group bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-emerald-200 transition-all text-left relative overflow-hidden"
                  >
                     <div className="absolute top-0 right-0 bg-emerald-50 p-2 rounded-bl-2xl opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowRight size={16} className="text-emerald-600" />
                     </div>
                     <h3 className="font-bold text-gray-800 text-lg mb-1 group-hover:text-emerald-700 transition-colors">
                        {option.name}
                     </h3>
                     <p className="text-xs text-gray-500 line-clamp-2 mb-3 h-8">
                        {option.description}
                     </p>
                     <div className="flex gap-2 text-xs font-medium">
                        <span className="bg-gray-100 px-2 py-1 rounded text-gray-600">{option.calories} kcal</span>
                        {option.servingSize && (
                           <span className="bg-emerald-50 px-2 py-1 rounded text-emerald-600">{option.servingSize}</span>
                        )}
                     </div>
                  </button>
               ))}
            </div>
            <button 
              onClick={() => setSearchOptions(null)}
              className="mt-4 text-sm text-gray-400 hover:text-gray-600 underline w-full text-center"
            >
              取消搜索
            </button>
          </section>
        )}

        {/* Selected Result */}
        {selectedFood && (
          <section className="relative">
             {imageLoading && !selectedFood.imageUrl && (
                <div className="absolute top-4 right-4 z-20 bg-black/70 text-white text-xs px-3 py-1 rounded-full flex items-center gap-2 backdrop-blur-md">
                   <Loader2 className="animate-spin" size={12} />
                   AI 生成图片中...
                </div>
             )}
             <NutritionResult 
               data={selectedFood} 
               onAdd={addToLog}
               onCancel={() => setSelectedFood(null)}
             />
          </section>
        )}

        {/* Daily Log */}
        <section>
           <DailyLog 
              logs={foodLogs} 
              onRemove={removeFromLog} 
              userProfile={userProfile} 
           />
        </section>
      </div>
      
      {/* Footer */}
      <footer className="mt-16 text-center text-gray-400 text-sm">
         <p>&copy; {new Date().getFullYear()} NutriScan. Powered by Gemini 2.5 Flash.</p>
      </footer>
    </div>
  );
}
