import { supabase } from '@/integrations/supabase/client';

export interface NutritionLog {
  id: string;
  user_id: string;
  date: string;
  meals_consumed?: any;
  water_intake_ml: number;
  feedback?: string;
  created_at: string;
}

export interface NutritionLogInput {
  date: string;
  meals_consumed?: any;
  water_intake_ml: number;
}

export const fetchNutritionLogs = async (userId: string): Promise<NutritionLog[]> => {
  if (!userId) return [];
  
  try {
    const { data, error } = await supabase
      .from('nutrition_logs')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });
    
    if (error) throw error;
    
    return data || [];
  } catch (error) {
    console.error('Error fetching nutrition logs:', error);
    throw error;
  }
};

export const createNutritionLog = async (userId: string, log: NutritionLogInput): Promise<NutritionLog | null> => {
  if (!userId) return null;
  
  try {
    const { data, error } = await supabase
      .from('nutrition_logs')
      .insert({
        user_id: userId,
        ...log
      })
      .select()
      .single();
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error creating nutrition log:', error);
    throw error;
  }
};

export const updateNutritionLog = async (id: string, updates: Partial<NutritionLog>): Promise<NutritionLog | null> => {
  try {
    const { data, error } = await supabase
      .from('nutrition_logs')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error updating nutrition log:', error);
    throw error;
  }
};

export const deletNutritionLog = async (id: string): Promise<void> => {
  try {
    const { error } = await supabase
      .from('nutrition_logs')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  } catch (error) {
    console.error('Error deleting nutrition log:', error);
    throw error;
  }
};