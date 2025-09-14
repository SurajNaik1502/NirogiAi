
import React, { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Apple, ArrowRight, Utensils, Salad, ChevronRight, Loader2, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { generateHealthAdvice } from '@/services/geminiService';
import { fetchMealPlans, createMealPlan, MealPlanInput } from '@/services/mealPlanService';
import { fetchNutritionLogs, createNutritionLog, NutritionLogInput } from '@/services/nutritionLogService';

const Diet = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [mealPlanForm, setMealPlanForm] = useState<MealPlanInput>({
    height: 0,
    weight: 0,
    goal: 'maintain',
    time_limit_weeks: 4,
    activity_level: 'moderate',
    dietary_restrictions: []
  });
  const [generatedPlan, setGeneratedPlan] = useState<string>('');
  const [nutritionForm, setNutritionForm] = useState({
    meals: [''],
    water_intake_ml: 0
  });
  const [nutritionFeedback, setNutritionFeedback] = useState<string>('');

  const handleMealPlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const prompt = `Create a personalized meal plan for a person with the following details:
      Height: ${mealPlanForm.height}cm
      Weight: ${mealPlanForm.weight}kg
      Goal: ${mealPlanForm.goal} weight
      Time limit: ${mealPlanForm.time_limit_weeks} weeks
      Activity level: ${mealPlanForm.activity_level}
      Dietary restrictions: ${mealPlanForm.dietary_restrictions.join(', ') || 'None'}
      
      Please provide:
      1. Daily calorie target
      2. Macronutrient breakdown
      3. Sample meal plan for 3 days
      4. Recommended foods
      5. Tips for achieving the goal
      
      Format the response in a clear, structured way.`;

      const plan = await generateHealthAdvice(prompt);
      setGeneratedPlan(plan);

      // Save to database
      await createMealPlan(user.id, mealPlanForm);

      toast({
        title: "Meal Plan Generated",
        description: "Your personalized meal plan has been created!",
      });
    } catch (error) {
      console.error('Error generating meal plan:', error);
      toast({
        title: "Error",
        description: "Failed to generate meal plan. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleNutritionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const mealsText = nutritionForm.meals.filter(meal => meal.trim()).join(', ');
      const prompt = `Analyze this nutrition intake for today:
      Meals consumed: ${mealsText}
      Water intake: ${nutritionForm.water_intake_ml}ml
      
      Please provide:
      1. Assessment of nutritional balance
      2. Estimated calorie intake
      3. Missing nutrients or food groups
      4. Recommendations for improvement
      5. Water intake evaluation
      
      Be encouraging but honest about areas for improvement.`;

      const feedback = await generateHealthAdvice(prompt);
      setNutritionFeedback(feedback);

      // Save to database
      await createNutritionLog(user.id, {
        date: new Date().toISOString().split('T')[0],
        meals_consumed: { meals: nutritionForm.meals },
        water_intake_ml: nutritionForm.water_intake_ml
      });

      toast({
        title: "Nutrition Analyzed",
        description: "Your nutrition intake has been analyzed!",
      });
    } catch (error) {
      console.error('Error analyzing nutrition:', error);
      toast({
        title: "Error",
        description: "Failed to analyze nutrition. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addMealField = () => {
    setNutritionForm(prev => ({
      ...prev,
      meals: [...prev.meals, '']
    }));
  };

  const removeMealField = (index: number) => {
    setNutritionForm(prev => ({
      ...prev,
      meals: prev.meals.filter((_, i) => i !== index)
    }));
  };

  const updateMeal = (index: number, value: string) => {
    setNutritionForm(prev => ({
      ...prev,
      meals: prev.meals.map((meal, i) => i === index ? value : meal)
    }));
  };
  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Diet & Nutrition</h1>
          <p className="text-muted-foreground mt-1">
            Get personalized diet recommendations and track your nutrition
          </p>
        </div>
        
        <Tabs defaultValue="recommendations">
          <TabsList>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            <TabsTrigger value="meal-planner">Meal Planner</TabsTrigger>
            <TabsTrigger value="nutrition-tracker">Nutrition Tracker</TabsTrigger>
          </TabsList>
          
          <TabsContent value="recommendations" className="space-y-6 pt-4">
            <Card className="glass-morphism overflow-hidden">
              <div className="aspect-video relative">
                <img 
                  src="https://images.unsplash.com/photo-1490645935967-10de6ba17061" 
                  alt="Healthy meal" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
                  <h2 className="text-2xl font-semibold text-white">Your Personalized Diet Plan</h2>
                  <p className="text-white/80 mt-2">Based on your health profile and goals</p>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-lg transition-colors">
                    <div className="h-12 w-12 rounded-full bg-green-500/20 flex items-center justify-center">
                      <Apple className="h-6 w-6 text-green-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">Mediterranean Diet</h3>
                      <p className="text-sm text-muted-foreground">Recommended for your heart health</p>
                    </div>
                    <Button variant="ghost" size="icon">
                      <ChevronRight className="h-5 w-5" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-lg transition-colors">
                    <div className="h-12 w-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                      <Utensils className="h-6 w-6 text-blue-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">Low Carb Options</h3>
                      <p className="text-sm text-muted-foreground">Alternatives for your current meals</p>
                    </div>
                    <Button variant="ghost" size="icon">
                      <ChevronRight className="h-5 w-5" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-lg transition-colors">
                    <div className="h-12 w-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                      <Salad className="h-6 w-6 text-purple-500" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">Protein-Rich Meals</h3>
                      <p className="text-sm text-muted-foreground">Support your fitness activities</p>
                    </div>
                    <Button variant="ghost" size="icon">
                      <ChevronRight className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
                
                <Button className="w-full mt-6" variant="default">
                  Get Complete Diet Plan
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="glass-morphism">
                <CardHeader>
                  <CardTitle>Nutritional Deficiencies</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Vitamin D</span>
                      <span className="text-amber-500">Low</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: '30%' }}></div>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Iron</span>
                      <span className="text-green-500">Good</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 rounded-full" style={{ width: '75%' }}></div>
                    </div>
                    
                    <div className="flex justify-between">
                      <span>Calcium</span>
                      <span className="text-red-500">Very Low</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-red-500 rounded-full" style={{ width: '15%' }}></div>
                    </div>
                  </div>
                  
                  <Button variant="outline" className="w-full mt-6">
                    View All Nutrients
                  </Button>
                </CardContent>
              </Card>
              
              <Card className="glass-morphism">
                <CardHeader>
                  <CardTitle>Food Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500"></div>
                      <span>Fatty fish (salmon, mackerel)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500"></div>
                      <span>Leafy greens (spinach, kale)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500"></div>
                      <span>Nuts and seeds</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500"></div>
                      <span>Berries (blueberries, strawberries)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500"></div>
                      <span>Greek yogurt</span>
                    </li>
                  </ul>
                  
                  <Button variant="outline" className="w-full mt-6">
                    Get Shopping List
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="meal-planner" className="pt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-morphism">
                <CardHeader>
                  <CardTitle>Create Your Meal Plan</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleMealPlanSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="height">Height (cm)</Label>
                        <Input
                          id="height"
                          type="number"
                          value={mealPlanForm.height || ''}
                          onChange={(e) => setMealPlanForm(prev => ({ ...prev, height: parseInt(e.target.value) || 0 }))}
                          placeholder="e.g., 170"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="weight">Weight (kg)</Label>
                        <Input
                          id="weight"
                          type="number"
                          value={mealPlanForm.weight || ''}
                          onChange={(e) => setMealPlanForm(prev => ({ ...prev, weight: parseInt(e.target.value) || 0 }))}
                          placeholder="e.g., 70"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="goal">Goal</Label>
                      <Select value={mealPlanForm.goal} onValueChange={(value) => setMealPlanForm(prev => ({ ...prev, goal: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your goal" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="lose">Lose Weight</SelectItem>
                          <SelectItem value="gain">Gain Weight</SelectItem>
                          <SelectItem value="maintain">Maintain Weight</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time_limit">Time Limit (weeks)</Label>
                      <Input
                        id="time_limit"
                        type="number"
                        value={mealPlanForm.time_limit_weeks || ''}
                        onChange={(e) => setMealPlanForm(prev => ({ ...prev, time_limit_weeks: parseInt(e.target.value) || 0 }))}
                        placeholder="e.g., 12"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="activity">Activity Level</Label>
                      <Select value={mealPlanForm.activity_level} onValueChange={(value) => setMealPlanForm(prev => ({ ...prev, activity_level: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select activity level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="sedentary">Sedentary</SelectItem>
                          <SelectItem value="light">Light Exercise</SelectItem>
                          <SelectItem value="moderate">Moderate Exercise</SelectItem>
                          <SelectItem value="very_active">Very Active</SelectItem>
                          <SelectItem value="extremely_active">Extremely Active</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button type="submit" disabled={loading} className="w-full">
                      {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Utensils className="h-4 w-4 mr-2" />}
                      Generate Meal Plan
                    </Button>
                  </form>
                </CardContent>
              </Card>
              
              {generatedPlan && (
                <Card className="glass-morphism">
                  <CardHeader>
                    <CardTitle>Your Personalized Meal Plan</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <pre className="whitespace-pre-wrap text-sm">{generatedPlan}</pre>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="nutrition-tracker" className="pt-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-morphism">
                <CardHeader>
                  <CardTitle>Track Today's Nutrition</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleNutritionSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Meals Consumed</Label>
                      {nutritionForm.meals.map((meal, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            value={meal}
                            onChange={(e) => updateMeal(index, e.target.value)}
                            placeholder={`Meal ${index + 1} (e.g., Grilled chicken with rice)`}
                            className="flex-1"
                          />
                          {nutritionForm.meals.length > 1 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => removeMealField(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={addMealField}
                        className="w-full"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Another Meal
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="water">Water Intake (ml)</Label>
                      <Input
                        id="water"
                        type="number"
                        value={nutritionForm.water_intake_ml || ''}
                        onChange={(e) => setNutritionForm(prev => ({ ...prev, water_intake_ml: parseInt(e.target.value) || 0 }))}
                        placeholder="e.g., 2000"
                      />
                    </div>
                    <Button type="submit" disabled={loading} className="w-full">
                      {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Salad className="h-4 w-4 mr-2" />}
                      Analyze Nutrition
                    </Button>
                  </form>
                </CardContent>
              </Card>
              
              {nutritionFeedback && (
                <Card className="glass-morphism">
                  <CardHeader>
                    <CardTitle>Nutrition Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <pre className="whitespace-pre-wrap text-sm">{nutritionFeedback}</pre>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Diet;
