
export interface NutritionData {
  name: string;
  calories: number; // kcal
  protein: number; // g
  fat: number; // g
  carbs: number; // g
  fiber: number; // g
  sugar: number; // g
  description: string; // Short health tip or description
  imageUrl?: string; // Base64 string of generated image
  isCustom?: boolean; // Whether this data represents a custom total dish (not per 100g)
  servingSize?: string; // e.g. "200g" or "1个"
}

export interface FoodLogEntry extends NutritionData {
  id: string;
  timestamp: number;
}

export interface UserProfile {
  gender: 'male' | 'female';
  age: number;
  height: number; // cm
  weight: number; // kg
  activityLevel: number; // 1.2 to 1.9
  
  // Advanced Metrics
  currentBodyFat?: number; // %
  targetWeight: number; // kg
  targetBodyFat?: number; // %
  goalType: 'fat_loss' | 'recomp'; // 'healthy_fat_loss' or 'muscle_gain_fat_loss'
  durationDays: number;

  // Calculated Targets
  tdee: number;
  targetCalories: number;
  targetProtein: number;
  targetFat: number;
  targetCarbs: number;
}

export interface DailyAnalysis {
  score: number; // 0-10
  isBalanced: boolean;
  summary: string;
  deductions: string[]; // List of reasons for point deductions
  suggestions: string[];
}

// Extend the Window interface for the AI Studio platform API
declare global {
  // We augment the global AIStudio interface with the methods we need.
  // The property window.aistudio is already declared by the environment with type AIStudio.
  interface AIStudio {
    // Methods removed as they are already defined in the environment
  }
}
