-- Fix missing RLS policies for existing tables

-- medication_logs policies  
CREATE POLICY "Users can view their own medication logs" 
ON public.medication_logs 
FOR SELECT 
USING (
  medication_id IN (
    SELECT id FROM public.medications WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can create logs for their medications" 
ON public.medication_logs 
FOR INSERT 
WITH CHECK (
  medication_id IN (
    SELECT id FROM public.medications WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can update their own medication logs" 
ON public.medication_logs 
FOR UPDATE 
USING (
  medication_id IN (
    SELECT id FROM public.medications WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete their own medication logs" 
ON public.medication_logs 
FOR DELETE 
USING (
  medication_id IN (
    SELECT id FROM public.medications WHERE user_id = auth.uid()
  )
);

-- workouts policies
CREATE POLICY "Users can view workouts for their workout plans" 
ON public.workouts 
FOR SELECT 
USING (
  workout_plan_id IN (
    SELECT id FROM public.workout_plans WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can create workouts for their workout plans" 
ON public.workouts 
FOR INSERT 
WITH CHECK (
  workout_plan_id IN (
    SELECT id FROM public.workout_plans WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can update workouts for their workout plans" 
ON public.workouts 
FOR UPDATE 
USING (
  workout_plan_id IN (
    SELECT id FROM public.workout_plans WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete workouts for their workout plans" 
ON public.workouts 
FOR DELETE 
USING (
  workout_plan_id IN (
    SELECT id FROM public.workout_plans WHERE user_id = auth.uid()
  )
);

-- exercises policies
CREATE POLICY "Users can view exercises for their workouts" 
ON public.exercises 
FOR SELECT 
USING (
  workout_id IN (
    SELECT w.id FROM public.workouts w
    JOIN public.workout_plans wp ON w.workout_plan_id = wp.id
    WHERE wp.user_id = auth.uid()
  )
);

CREATE POLICY "Users can create exercises for their workouts" 
ON public.exercises 
FOR INSERT 
WITH CHECK (
  workout_id IN (
    SELECT w.id FROM public.workouts w
    JOIN public.workout_plans wp ON w.workout_plan_id = wp.id
    WHERE wp.user_id = auth.uid()
  )
);

CREATE POLICY "Users can update exercises for their workouts" 
ON public.exercises 
FOR UPDATE 
USING (
  workout_id IN (
    SELECT w.id FROM public.workouts w
    JOIN public.workout_plans wp ON w.workout_plan_id = wp.id
    WHERE wp.user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete exercises for their workouts" 
ON public.exercises 
FOR DELETE 
USING (
  workout_id IN (
    SELECT w.id FROM public.workouts w
    JOIN public.workout_plans wp ON w.workout_plan_id = wp.id
    WHERE wp.user_id = auth.uid()
  )
);

-- diet_plan_meals policies
CREATE POLICY "Users can view meals for their diet plans" 
ON public.diet_plan_meals 
FOR SELECT 
USING (
  diet_plan_id IN (
    SELECT id FROM public.diet_plans WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can create meals for their diet plans" 
ON public.diet_plan_meals 
FOR INSERT 
WITH CHECK (
  diet_plan_id IN (
    SELECT id FROM public.diet_plans WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can update meals for their diet plans" 
ON public.diet_plan_meals 
FOR UPDATE 
USING (
  diet_plan_id IN (
    SELECT id FROM public.diet_plans WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete meals for their diet plans" 
ON public.diet_plan_meals 
FOR DELETE 
USING (
  diet_plan_id IN (
    SELECT id FROM public.diet_plans WHERE user_id = auth.uid()
  )
);