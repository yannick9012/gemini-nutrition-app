import React, { useState } from 'react';
import { Calculator, Activity, Ruler, Weight, User, Target, Calendar, Percent, ArrowRight, CheckCircle2 } from 'lucide-react';
import { UserProfile } from '../types';

interface TDEEFormProps {
  onComplete: (profile: UserProfile) => void;
}

const TDEEForm: React.FC<TDEEFormProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    gender: 'male' as 'male' | 'female',
    age: 30,
    height: 170,
    weight: 70,
    activityLevel: 1.375,
    currentBodyFat: 20,
    targetWeight: 65,
    targetBodyFat: 15,
    goalType: 'fat_loss' as 'fat_loss' | 'recomp',
    durationDays: 60
  });

  const [calculatedValues, setCalculatedValues] = useState({
    tdee: 0,
    targetCalories: 0,
    targetProtein: 0,
    targetFat: 0,
    targetCarbs: 0
  });

  const [suggestions, setSuggestions] = useState({
    targetCalories: 0,
    targetProtein: 0,
    targetFat: 0,
    targetCarbs: 0
  });

  const calculate = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 1. Calculate BMR (Mifflin-St Jeor)
    let bmr = (10 * formData.weight) + (6.25 * formData.height) - (5 * formData.age);
    bmr += formData.gender === 'male' ? 5 : -161;
    
    // 2. Calculate TDEE
    const tdee = Math.round(bmr * formData.activityLevel);

    // 3. Determine Calorie Deficit/Surplus based on Goal & Time
    const weightDiff = formData.weight - formData.targetWeight; // Positive means need to lose
    let dailyCalorieAdjustment = 0;

    if (weightDiff > 0) {
      // Weight Loss Needed
      const totalCaloriesToBurn = weightDiff * 7700; // Approx 7700 kcal per kg of fat
      dailyCalorieAdjustment = -Math.round(totalCaloriesToBurn / formData.durationDays);
    } else {
      // Weight Gain (or Maintenance)
      // For Recomp/Muscle Gain, slight surplus
      dailyCalorieAdjustment = 300; 
    }

    // Safety Floor: Don't suggest dangerously low calories
    // Cap deficit at -1000 or min 1200 kcal
    let targetCalories = tdee + dailyCalorieAdjustment;
    const minSafeCalories = Math.max(1200, Math.round(bmr)); // Don't go below BMR typically
    
    if (targetCalories < minSafeCalories && weightDiff > 0) {
       targetCalories = minSafeCalories;
       // Note: In a real app we might warn the user the timeline is too aggressive
    }

    // 4. Calculate Macros based on Goal Type
    let targetProtein = 0;
    let targetFat = 0;
    let targetCarbs = 0;

    if (formData.goalType === 'recomp') {
      // Recomp (Lose Fat + Gain Muscle): High Protein is key
      // 2.2g - 2.4g protein per kg
      targetProtein = Math.round(formData.weight * 2.2);
      // Moderate Fat: 25% of calories
      targetFat = Math.round((targetCalories * 0.25) / 9);
    } else {
      // Healthy Fat Loss: Sustainable balance
      // 1.6g - 1.8g protein per kg
      targetProtein = Math.round(formData.weight * 1.8);
      // Balanced Fat: 30% of calories
      targetFat = Math.round((targetCalories * 0.30) / 9);
    }

    // Remainder to Carbs
    const caloriesUsed = (targetProtein * 4) + (targetFat * 9);
    const remainingCalories = Math.max(0, targetCalories - caloriesUsed);
    targetCarbs = Math.round(remainingCalories / 4);

    const result = {
      tdee,
      targetCalories,
      targetProtein,
      targetFat,
      targetCarbs
    };

    setCalculatedValues(result);
    setSuggestions(result);
    setStep(3);
  };

  const handleFinalSubmit = () => {
    onComplete({
      ...formData,
      ...calculatedValues
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="bg-gray-900 p-6 text-center shrink-0">
          <div className="mx-auto bg-emerald-500 w-12 h-12 rounded-full flex items-center justify-center mb-3 text-white shadow-lg shadow-emerald-900/50">
            <Calculator size={24} />
          </div>
          <h2 className="text-2xl font-bold text-white">定制您的专属计划</h2>
          <p className="text-gray-400 text-sm mt-1">
            {step === 1 ? '第一步：基础身体数据' : step === 2 ? '第二步：设定目标与周期' : '第三步：调整与确认'}
          </p>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
          {step === 1 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
               {/* Gender */}
               <div className="flex gap-4">
                  <label className={`flex-1 cursor-pointer border-2 rounded-2xl p-4 flex flex-col items-center gap-2 transition-all ${formData.gender === 'male' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-emerald-200'}`}>
                    <input 
                      type="radio" 
                      name="gender" 
                      className="hidden" 
                      checked={formData.gender === 'male'} 
                      onChange={() => setFormData({...formData, gender: 'male'})}
                    />
                    <span className="text-2xl">👨</span>
                    <span className="font-bold text-sm">男性</span>
                  </label>
                  <label className={`flex-1 cursor-pointer border-2 rounded-2xl p-4 flex flex-col items-center gap-2 transition-all ${formData.gender === 'female' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-emerald-200'}`}>
                    <input 
                      type="radio" 
                      name="gender" 
                      className="hidden" 
                      checked={formData.gender === 'female'} 
                      onChange={() => setFormData({...formData, gender: 'female'})}
                    />
                    <span className="text-2xl">👩</span>
                    <span className="font-bold text-sm">女性</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 flex items-center gap-1 ml-1"><User size={14}/> 年龄</label>
                      <input 
                        type="number" 
                        required 
                        value={formData.age || ''} 
                        onChange={e => setFormData({...formData, age: Number(e.target.value)})} 
                        className="input-field" 
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 flex items-center gap-1 ml-1"><Ruler size={14}/> 身高 (cm)</label>
                      <input 
                        type="number" 
                        required 
                        value={formData.height || ''} 
                        onChange={e => setFormData({...formData, height: Number(e.target.value)})} 
                        className="input-field" 
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 flex items-center gap-1 ml-1"><Weight size={14}/> 当前体重 (kg)</label>
                      <input 
                        type="number" 
                        required 
                        value={formData.weight || ''} 
                        onChange={e => setFormData({...formData, weight: Number(e.target.value)})} 
                        className="input-field" 
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 flex items-center gap-1 ml-1"><Percent size={14}/> 当前体脂率 (%)</label>
                      <input 
                        type="number" 
                        value={formData.currentBodyFat || ''} 
                        onChange={e => setFormData({...formData, currentBodyFat: Number(e.target.value)})} 
                        className="input-field" 
                      />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-xs font-bold text-gray-500 flex items-center gap-1 ml-1"><Activity size={14}/> 平时活动量</label>
                   <select 
                       className="input-field w-full appearance-none"
                       value={formData.activityLevel}
                       onChange={e => setFormData({...formData, activityLevel: Number(e.target.value)})}
                   >
                       <option value={1.2}>久坐 (几乎不运动)</option>
                       <option value={1.375}>轻度 (每周 1-3 次)</option>
                       <option value={1.55}>中度 (每周 3-5 次)</option>
                       <option value={1.725}>高度 (每周 6-7 次)</option>
                   </select>
                </div>

                <button 
                  type="button" 
                  onClick={() => setStep(2)}
                  className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all flex items-center justify-center gap-2"
                >
                  下一步 <ArrowRight size={18} />
                </button>
            </div>
          )}
          
          {step === 2 && (
            <form onSubmit={calculate} className="space-y-6 animate-in slide-in-from-right-4 duration-300">
               {/* Goal Type */}
               <div className="space-y-3">
                  <label className="text-xs font-bold text-gray-500 ml-1">选择您的主要目标</label>
                  <div className="grid grid-cols-1 gap-3">
                    <label className={`cursor-pointer border-2 rounded-2xl p-4 flex items-center gap-4 transition-all ${formData.goalType === 'fat_loss' ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200' : 'border-gray-200 hover:border-emerald-200'}`}>
                      <input 
                        type="radio" 
                        name="goalType" 
                        className="hidden" 
                        checked={formData.goalType === 'fat_loss'} 
                        onChange={() => setFormData({...formData, goalType: 'fat_loss'})}
                      />
                      <div className="bg-white p-2 rounded-full shadow-sm text-emerald-500"><Target size={20} /></div>
                      <div>
                         <div className="font-bold text-gray-800">健康减脂</div>
                         <div className="text-xs text-gray-500 mt-0.5">稳步降低体重，保持基础代谢</div>
                      </div>
                    </label>

                    <label className={`cursor-pointer border-2 rounded-2xl p-4 flex items-center gap-4 transition-all ${formData.goalType === 'recomp' ? 'border-purple-500 bg-purple-50 ring-2 ring-purple-200' : 'border-gray-200 hover:border-purple-200'}`}>
                      <input 
                        type="radio" 
                        name="goalType" 
                        className="hidden" 
                        checked={formData.goalType === 'recomp'} 
                        onChange={() => setFormData({...formData, goalType: 'recomp'})}
                      />
                      <div className="bg-white p-2 rounded-full shadow-sm text-purple-500"><Activity size={20} /></div>
                      <div>
                         <div className="font-bold text-gray-800">减脂增肌 (Recomp)</div>
                         <div className="text-xs text-gray-500 mt-0.5">高蛋白饮食，塑形与减脂同步进行</div>
                      </div>
                    </label>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 flex items-center gap-1 ml-1"><Weight size={14}/> 目标体重 (kg)</label>
                      <input 
                        type="number" 
                        required 
                        value={formData.targetWeight || ''} 
                        onChange={e => setFormData({...formData, targetWeight: Number(e.target.value)})} 
                        className="input-field" 
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 flex items-center gap-1 ml-1"><Percent size={14}/> 目标体脂率 (%)</label>
                      <input 
                        type="number" 
                        value={formData.targetBodyFat || ''} 
                        onChange={e => setFormData({...formData, targetBodyFat: Number(e.target.value)})} 
                        className="input-field" 
                      />
                   </div>
               </div>

               <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 flex items-center gap-1 ml-1"><Calendar size={14}/> 计划周期 (天)</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      required 
                      min="14" max="365"
                      value={formData.durationDays || ''} 
                      onChange={e => setFormData({...formData, durationDays: Number(e.target.value)})} 
                      className="input-field" 
                    />
                    <span className="absolute right-4 top-3.5 text-gray-400 text-sm font-bold pointer-events-none">Days</span>
                  </div>
                  <p className="text-[10px] text-gray-400 ml-1">建议周期：30 - 90 天以获得最佳效果</p>
               </div>

               <div className="flex gap-3 pt-4">
                 <button 
                    type="button" 
                    onClick={() => setStep(1)}
                    className="flex-1 py-4 font-bold text-gray-500 hover:bg-gray-100 rounded-2xl transition-all"
                  >
                    上一步
                  </button>
                  <button 
                    type="submit" 
                    className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all transform active:scale-[0.98]"
                  >
                    生成营养方案
                  </button>
               </div>
            </form>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
               <div className="text-center mb-4">
                  <div className="text-sm text-gray-500">根据您的数据计算的每日总消耗 (TDEE)</div>
                  <div className="text-3xl font-extrabold text-gray-800">{calculatedValues.tdee} <span className="text-sm font-normal text-gray-400">kcal</span></div>
               </div>

               <div className="grid grid-cols-1 gap-4">
                  {/* Calories */}
                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                      <div className="flex justify-between items-center mb-2">
                         <div className="flex items-center gap-2">
                            <span className="bg-white p-1.5 rounded-lg shadow-sm">🔥</span>
                            <span className="font-bold text-gray-700">每日热量目标</span>
                         </div>
                         <div className="text-xs text-gray-400 bg-white px-2 py-1 rounded border border-gray-100">AI 建议: {suggestions.targetCalories}</div>
                      </div>
                      <div className="relative">
                         <input 
                           type="number" 
                           value={calculatedValues.targetCalories || ''}
                           onChange={(e) => setCalculatedValues({...calculatedValues, targetCalories: Number(e.target.value)})}
                           className="input-field text-center text-xl"
                         />
                         <span className="absolute right-4 top-3.5 text-gray-400 text-xs font-bold pointer-events-none">kcal</span>
                      </div>
                  </div>

                  {/* Macros Group */}
                  <div className="grid grid-cols-3 gap-3">
                     {/* Protein */}
                     <div className="bg-emerald-50/50 p-3 rounded-2xl border border-emerald-100">
                        <div className="text-xs text-emerald-800 font-bold mb-1 text-center">蛋白质</div>
                        <div className="text-[10px] text-emerald-600/70 text-center mb-2">建议: {suggestions.targetProtein}g</div>
                        <input 
                           type="number" 
                           value={calculatedValues.targetProtein || ''}
                           onChange={(e) => setCalculatedValues({...calculatedValues, targetProtein: Number(e.target.value)})}
                           className="w-full p-2 bg-white border border-emerald-200 rounded-lg text-center font-bold text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                         />
                     </div>
                     {/* Fat */}
                     <div className="bg-red-50/50 p-3 rounded-2xl border border-red-100">
                        <div className="text-xs text-red-800 font-bold mb-1 text-center">脂肪</div>
                        <div className="text-[10px] text-red-600/70 text-center mb-2">建议: {suggestions.targetFat}g</div>
                        <input 
                           type="number" 
                           value={calculatedValues.targetFat || ''}
                           onChange={(e) => setCalculatedValues({...calculatedValues, targetFat: Number(e.target.value)})}
                           className="w-full p-2 bg-white border border-red-200 rounded-lg text-center font-bold text-red-700 focus:outline-none focus:ring-2 focus:ring-red-200"
                         />
                     </div>
                     {/* Carbs */}
                     <div className="bg-blue-50/50 p-3 rounded-2xl border border-blue-100">
                        <div className="text-xs text-blue-800 font-bold mb-1 text-center">碳水</div>
                        <div className="text-[10px] text-blue-600/70 text-center mb-2">建议: {suggestions.targetCarbs}g</div>
                        <input 
                           type="number" 
                           value={calculatedValues.targetCarbs || ''}
                           onChange={(e) => setCalculatedValues({...calculatedValues, targetCarbs: Number(e.target.value)})}
                           className="w-full p-2 bg-white border border-blue-200 rounded-lg text-center font-bold text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
                         />
                     </div>
                  </div>
               </div>
                
               <div className="pt-4 flex gap-3">
                   <button 
                    type="button" 
                    onClick={() => setStep(2)}
                    className="flex-1 py-4 font-bold text-gray-500 hover:bg-gray-100 rounded-2xl transition-all"
                  >
                    返回修改
                  </button>
                   <button 
                    type="button"
                    onClick={handleFinalSubmit} 
                    className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all transform active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={20} />
                    确认开启计划
                  </button>
               </div>
            </div>
          )}
        </div>
      </div>
      <style>{`
        .input-field {
          width: 100%;
          padding: 12px;
          background-color: #f9fafb;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          outline: none;
          font-weight: 600;
          color: #1f2937;
          transition: all 0.2s;
        }
        .input-field:focus {
          border-color: #10b981;
          background-color: #ffffff;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
        }
      `}</style>
    </div>
  );
};

export default TDEEForm;