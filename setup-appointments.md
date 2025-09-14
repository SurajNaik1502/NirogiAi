# Setup Appointments Table

The appointments feature requires a database table to be created. Follow these steps to set up the appointments table in your Supabase database:

## Option 1: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard: https://supabase.com/dashboard/project/qclwtisbmuwdneaitjow
2. Navigate to the SQL Editor
3. Run the following SQL script:

```sql
-- Create appointments table
CREATE TABLE IF NOT EXISTS public.appointments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doctor_name text NOT NULL,
  doctor_specialty text,
  hospital_name text,
  datetime timestamptz NOT NULL,
  notes text,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Create policies for appointments
CREATE POLICY IF NOT EXISTS "Users can view their own appointments" 
ON public.appointments 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can create their own appointments" 
ON public.appointments 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update their own appointments" 
ON public.appointments 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can delete their own appointments" 
ON public.appointments 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_appointments_user_id ON public.appointments(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_datetime ON public.appointments(datetime);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON public.appointments(status);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER handle_appointments_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
```

## Option 2: Using Supabase CLI

If you have the Supabase CLI installed and configured:

1. Make sure you're logged in: `npx supabase login`
2. Link your project: `npx supabase link --project-ref qclwtisbmuwdneaitjow`
3. Push the migration: `npx supabase db push`

## Verification

After running the SQL script, you should be able to:

1. Navigate to the Appointments page in your app
2. Click "New Appointment" 
3. Fill out the form and schedule an appointment
4. See the appointment appear in your appointments list

## Troubleshooting

If you encounter any issues:

1. Make sure you're running the SQL script in the correct Supabase project
2. Check that RLS (Row Level Security) is enabled on the appointments table
3. Verify that the policies are created correctly
4. Check the browser console for any error messages

The appointments feature will now work correctly with full CRUD operations (Create, Read, Update, Delete) and proper user isolation through RLS policies.
