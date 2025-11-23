import React, { useMemo, useState } from 'react';
import { Trash2, Flame, Leaf, Brain, ChevronRight, Target, AlertCircle, Award, XCircle, CheckCircle } from 'lucide-react';
import { FoodLogEntry, DailyAnalysis, UserProfile } from '../types';
import { evaluateDailyIntake } from '../services/geminiService';

interface DailyLogProps {
  logs: FoodLogEntry[];
  onRemove: (id: string) => void;
  userProfile: UserProfile | null;
}

const DailyLog: React.FC<DailyLogProps> = ({ logs, onRemove, userProfile }) => {
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<DailyAnalysis | null>(null);

  const totals = useMemo(() => {
    return logs.reduce((acc, curr) => ({
      calories: acc.calories + curr.calories,
      protein: acc.protein + curr.protein,
      fat: acc.fat + curr.fat,
      carbs: acc.carbs + curr.carbs,
    }), { calories: 0, protein: 0, fat: 0, carbs: 0 });
  }, [logs]);

  const handleAnalysis = async () => {
    if (!userProfile || logs.length === 0) return;
    setAnalyzing(true);
    try {
      const result = await evaluateDailyIntake(logs, userProfile.tdee);
      setAnalysis(result);
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(false);
    }
  };

  const MacroProgress = ({ label, current, target, color, unit = 'g' }: { label: string, current: number, target: number, color: string, unit?: string }) => {
    const percent = Math.min((current / target) * 100, 100);
    const isOver = current > target;
    
    return (
      <div className="space-y-1">
         <div className="flex justify-between text-xs font-bold text-gray-500">
            <span>{label}</span>
            <span className={`${isOver ? 'text-red-500' : 'text-gray-700'}`}>
               {Math.round(current)} / {target}{unit}
            </span>
         </div>
         <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${color}`} 
              style={{ width: `${percent}%` }}
            />
         </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Summary Dashboard */}
      {userProfile && (
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6">
           <div className="flex items-center gap-2 mb-6">
              <div className="bg-gray-900 text-white p-2 rounded-lg">
                <Target size={20} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">今日目标进度</h3>
                <p className="text-xs text-gray-500">
                   {userProfile.goalType === 'fat_loss' ? '健康减脂模式' : '减脂增肌模式'} • TDEE: {userProfile.tdee}
                </p>
              </div>
           </div>

           {/* Main Calorie Circle or Big Bar */}
           <div className="mb-8">
              <div className="flex justify-between items-end mb-2">
                 <div>
                    <span className="text-3xl font-extrabold text-gray-800">{Math.round(totals.calories)}</span>
                    <span className="text-gray-400 text-sm font-medium ml-1">/ {userProfile.targetCalories} kcal</span>
                 </div>
                 <div className="text-right">
                    <span className={`text-sm font-bold ${totals.calories > userProfile.targetCalories ? 'text-red-500' : 'text-emerald-500'}`}>
                       {totals.calories > userProfile.targetCalories ? '超标' : '剩余'} {Math.abs(userProfile.targetCalories - Math.round(totals.calories))}
                    </span>
                 </div>
              </div>
              <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                 <div 
                   className={`h-full transition-all duration-1000 ease-out ${totals.calories > userProfile.targetCalories ? 'bg-red-400' : 'bg-gray-800'}`}
                   style={{ width: `${Math.min((totals.calories / userProfile.targetCalories) * 100, 100)}%` }}
                 />
              </div>
           </div>

           {/* Macros Grid */}
           <div className="grid grid-cols-3 gap-6">
              <MacroProgress 
                label="蛋白质" 
                current={totals.protein} 
                target={userProfile.targetProtein} 
                color="bg-emerald-500" 
              />
              <MacroProgress 
                label="脂肪" 
                current={totals.fat} 
                target={userProfile.targetFat} 
                color="bg-red-400" 
              />
              <MacroProgress 
                label="碳水" 
                current={totals.carbs} 
                target={userProfile.targetCarbs} 
                color="bg-blue-400" 
              />
           </div>

           {/* AI Analysis Button/Section */}
           <div className="mt-8 pt-6 border-t border-gray-50">
              {!analysis ? (
                <button 
                  onClick={handleAnalysis}
                  disabled={analyzing || logs.length === 0}
                  className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl font-semibold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {analyzing ? (
                     <span className="animate-pulse">AI 正在深度评估今日摄入...</span>
                  ) : (
                     <>
                       <Brain size={18} />
                       结束今日并生成评分报告
                     </>
                  )}
                </button>
              ) : (
                <div className="bg-indigo-50/80 rounded-2xl p-6 animate-in slide-in-from-top-4 border border-indigo-100">
                   {/* Score Header */}
                   <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-3">
                          <div className="bg-indigo-600 p-3 rounded-xl text-white shadow-indigo-200 shadow-lg">
                             <Award size={24} />
                          </div>
                          <div>
                             <h4 className="font-bold text-indigo-900 text-lg">今日综合评分</h4>
                             <p className="text-indigo-600/70 text-xs">基于您的目标与摄入分析</p>
                          </div>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="flex items-center justify-center w-16 h-16 rounded-full border-4 border-white bg-indigo-600 shadow-lg">
                           <span className="text-3xl font-extrabold text-white">
                              {analysis.score}
                           </span>
                        </div>
                        <span className="text-[10px] font-bold text-indigo-400 mt-1 uppercase tracking-wider">/ 10 分</span>
                      </div>
                   </div>

                   {/* Summary Box */}
                   <div className="bg-white p-5 rounded-xl mb-5 border border-indigo-100 shadow-sm">
                       <h5 className="text-xs font-bold text-gray-400 uppercase mb-2">详细总结</h5>
                       <p className="text-gray-800 text-sm leading-relaxed text-justify">{analysis.summary}</p>
                   </div>
                   
                   {/* Two Columns: Deductions & Suggestions */}
                   <div className="grid grid-cols-1 gap-4">
                      
                      {/* Deductions */}
                      {analysis.deductions && analysis.deductions.length > 0 && (
                         <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                             <h5 className="font-bold text-red-800 text-xs uppercase tracking-wide mb-3 flex items-center gap-1.5">
                                <AlertCircle size={14} className="fill-red-200 text-red-600" /> 
                                扣分项
                             </h5>
                             <ul className="space-y-2">
                                {analysis.deductions.map((d, i) => (
                                   <li key={i} className="text-sm text-red-800 flex items-start gap-2.5 bg-white/60 p-2 rounded-lg">
                                      <XCircle size={16} className="mt-0.5 shrink-0 text-red-500" />
                                      <span>{d}</span>
                                   </li>
                                ))}
                             </ul>
                         </div>
                      )}

                      {/* Suggestions */}
                      {analysis.suggestions && analysis.suggestions.length > 0 && (
                        <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                            <h5 className="font-bold text-emerald-800 text-xs uppercase tracking-wide mb-3 flex items-center gap-1.5">
                              <CheckCircle size={14} className="fill-emerald-200 text-emerald-600" /> 
                              改进建议
                            </h5>
                            <ul className="space-y-2">
                              {analysis.suggestions.map((s, i) => (
                                  <li key={i} className="text-sm text-emerald-800 flex items-start gap-2.5 bg-white/60 p-2 rounded-lg">
                                    <ChevronRight size={16} className="mt-0.5 shrink-0 text-emerald-500" />
                                    <span>{s}</span>
                                  </li>
                              ))}
                            </ul>
                        </div>
                      )}

                   </div>

                   <button 
                     onClick={() => setAnalysis(null)}
                     className="mt-6 w-full py-2 text-xs font-bold text-indigo-400 hover:text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                   >
                     收起报告
                   </button>
                </div>
              )}
           </div>
        </div>
      )}

      {/* Food List */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-emerald-50 to-white">
          <h3 className="font-bold text-gray-800 text-lg">今日摄入清单</h3>
          <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-emerald-100 shadow-sm">
             <Flame size={16} className="text-orange-500 fill-orange-500" />
             <span className="text-sm font-bold text-gray-800">{Math.round(totals.calories)} kcal</span>
          </div>
        </div>

        {logs.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
               <span className="text-2xl">🥗</span>
            </div>
            <p className="text-gray-500">尚未添加食物</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-xs text-gray-400 border-b border-gray-50">
                  <th className="p-4 font-medium uppercase tracking-wider w-20">图片</th>
                  <th className="p-4 font-medium uppercase tracking-wider">食物名称</th>
                  <th className="p-4 font-medium uppercase tracking-wider text-right">热量</th>
                  <th className="p-4 font-medium uppercase tracking-wider text-right text-blue-400">碳水</th>
                  <th className="p-4 font-medium uppercase tracking-wider text-right text-emerald-500">蛋白质</th>
                  <th className="p-4 font-medium uppercase tracking-wider text-right text-red-400">脂肪</th>
                  <th className="p-4 font-medium uppercase tracking-wider text-right w-16"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {logs.map((log) => (
                  <tr key={log.id} className="group hover:bg-gray-50 transition-colors">
                    <td className="p-4">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 border border-gray-100 flex items-center justify-center">
                         {log.imageUrl ? (
                            <img src={log.imageUrl} alt={log.name} className="w-full h-full object-cover" />
                         ) : (
                            <Leaf size={20} className="text-emerald-300" />
                         )}
                      </div>
                    </td>
                    <td className="p-4 font-medium text-gray-800">
                        <div>{log.name}</div>
                        {log.servingSize && <div className="text-xs text-gray-400 font-normal">{log.servingSize}</div>}
                    </td>
                    <td className="p-4 text-right text-gray-800 font-bold">{log.calories}</td>
                    <td className="p-4 text-right text-gray-500">{log.carbs}g</td>
                    <td className="p-4 text-right text-gray-500">{log.protein}g</td>
                    <td className="p-4 text-right text-gray-500">{log.fat}g</td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => onRemove(log.id)}
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50/50 border-t border-gray-100">
                 <tr>
                    <td className="p-4"></td>
                    <td className="p-4 font-bold text-gray-800">总计</td>
                    <td className="p-4 text-right font-bold text-gray-800">{Math.round(totals.calories)}</td>
                    <td className="p-4 text-right font-bold text-blue-500">{Math.round(totals.carbs)}g</td>
                    <td className="p-4 text-right font-bold text-emerald-500">{Math.round(totals.protein)}g</td>
                    <td className="p-4 text-right font-bold text-red-500">{Math.round(totals.fat)}g</td>
                    <td></td>
                 </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DailyLog;