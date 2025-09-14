import { supabase } from '@/integrations/supabase/client';

export interface MealPlan {
  id: string;
  user_id: string;
  height: number;
  weight: number;
  goal: string;
  time_limit_weeks?: number;
  activity_level: string;
  dietary_restrictions: string[];
  plan_data?: any;
  created_at: string;
  updated_at: string;
}

export interface MealPlanInput {
  height: number;
  weight: number;
  goal: string;
  time_limit_weeks?: number;
  activity_level: string;
  dietary_restrictions: string[];
}

export const fetchMealPlans = async (userId: string): Promise<MealPlan[]> => {
  if (!userId) return [];
  
  try {
    const { data, error } = await supabase
      .from('meal_plans')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    
    return data || [];
  } catch (error) {
    console.error('Error fetching meal plans:', error);
    throw error;
  }
};

export const createMealPlan = async (userId: string, mealPlan: MealPlanInput): Promise<MealPlan | null> => {
  if (!userId) return null;
  
  try {
    const { data, error } = await supabase
      .from('meal_plans')
      .insert({
        user_id: userId,
        ...mealPlan
      })
      .select()
      .single();
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error creating meal plan:', error);
    throw error;
  }
};

export const updateMealPlan = async (id: string, updates: Partial<MealPlan>): Promise<MealPlan | null> => {
  try {
    const { data, error } = await supabase
      .from('meal_plans')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error updating meal plan:', error);
    throw error;
  }
};

export const deleteMealPlan = async (id: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('meal_plans')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  } catch (error) {
    console.error('Error deleting meal plan:', error);
    throw error;
  }
};