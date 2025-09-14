
import React from 'react';
import Layout from '@/components/layout/Layout';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Activity, 
  Brain, 
  HeartPulse, 
  FileText, 
  MessageCircle, 
  Pill, 
  Scan, 
  ArrowRight 
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { fetchMedications, Medication } from '@/services/medicationService';

const healthScore = 82;

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [medications, setMedications] = useState<Medication[]>([]);
  
  const firstName = user?.user_metadata?.first_name || user?.user_metadata?.firstName || 'User';

  useEffect(() => {
    const loadMedications = async () => {
      if (user) {
        try {
          const meds = await fetchMedications(user.id);
          setMedications(meds.slice(0, 2)); // Show only first 2 for dashboard
        } catch (error) {
          console.error('Error loading medications:', error);
        }
      }
    };
    loadMedications();
  }, [user]);

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back {firstName}</h1>
          <p className="text-muted-foreground mt-1">Here's an overview of your health status.</p>
        </div>
        
        {/* Health Score */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-morphism col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <HeartPulse className="h-5 w-5 text-health-pink" />
                Health Score
              </CardTitle>
              <CardDescription>Your overall wellness rating</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-4">
                <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle
                      className="text-secondary stroke-current"
                      strokeWidth={10}
                      cx={50}
                      cy={50}
                      r={40}
                      fill="transparent"
                    />
                    <circle
                      className="text-health-purple stroke-current animate-pulse-glow"
                      strokeWidth={10}
                      strokeLinecap="round"
                      strokeDasharray={`${healthScore * 2.51}, 251`}
                      strokeDashoffset={0}
                      cx={50}
                      cy={50}
                      r={40}
                      fill="transparent"
                      style={{ transformOrigin: 'center', transform: 'rotate(-90deg)' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl font-bold health-gradient">{healthScore}</span>
                  </div>
                </div>
                <span className="text-sm text-muted-foreground">Great job! You're in good health.</span>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="glass-morphism col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-health-blue" />
                Quick Actions
              </CardTitle>
              <CardDescription>Access key features</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <Button 
                variant="secondary" 
                className="flex flex-col h-auto py-4 gap-y-1 items-center justify-center"
                onClick={() => navigate('/consultant')}
              >
                <MessageCircle className="h-5 w-5 mb-1" />
                <span className="text-xs">Consult AI</span>
              </Button>
              <Button 
                variant="secondary" 
                className="flex flex-col h-auto py-4 gap-y-1 items-center justify-center"
                onClick={() => navigate('/mental-health')}
              >
                <Brain className="h-5 w-5 mb-1" />
                <span className="text-xs">Mental Check</span>
              </Button>
              <Button 
                variant="secondary" 
                className="flex flex-col h-auto py-4 gap-y-1 items-center justify-center"
                onClick={() => navigate('/report-analyzer')}
              >
                <FileText className="h-5 w-5 mb-1" />
                <span className="text-xs">Report Analyzer</span>
              </Button>
              <Button 
                variant="secondary" 
                className="flex flex-col h-auto py-4 gap-y-1 items-center justify-center"
                onClick={() => navigate('/skin-analysis')}
              >
                <Scan className="h-5 w-5 mb-1" />
                <span className="text-xs">Skin Analysis</span>
              </Button>
            </CardContent>
          </Card>

          {/* Upcoming Reminders */}
          <Card className="glass-morphism col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Pill className="h-5 w-5 text-health-orange" />
                Medication Reminders
              </CardTitle>
              <CardDescription>Today's schedule</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {medications.length > 0 ? (
                <>
                  <div className="space-y-2">
                    {medications.map((medication) => (
                      <div key={medication.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">{medication.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {medication.dosage} - {medication.frequency}
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          Take
                        </Button>
                      </div>
                    ))}
                  </div>
                  <Button 
                    variant="link" 
                    className="flex items-center justify-end w-full p-0 h-auto"
                    onClick={() => navigate('/medicine-tracker')}
                  >
                    <span className="text-sm">View all medications</span>
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </>
              ) : (
                <div className="text-center text-muted-foreground py-4">
                  <Pill className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No medications added yet</p>
                  <Button 
                    variant="link" 
                    className="text-sm mt-2"
                    onClick={() => navigate('/medicine-tracker')}
                  >
                    Add medications
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Weekly Progress */}
        <Card className="glass-morphism">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-health-blue" />
              Weekly Health Trends
            </CardTitle>
            <CardDescription>Your progress this week</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Steps Goal (10,000)</span>
                <span className="text-sm font-medium">78%</span>
              </div>
              <Progress value={78} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Water Intake (2L)</span>
                <span className="text-sm font-medium">65%</span>
              </div>
              <Progress value={65} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Sleep Quality</span>
                <span className="text-sm font-medium">92%</span>
              </div>
              <Progress value={92} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Meditation Sessions</span>
                <span className="text-sm font-medium">50%</span>
              </div>
              <Progress value={50} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Featured Health Tips */}
        <Card className="glass-morphism">
          <CardHeader>
            <CardTitle>Health Tips</CardTitle>
            <CardDescription>Personalized for you</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="neo-blur">
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-2">Boost Your Immune System</h3>
                <p className="text-sm text-muted-foreground">Try adding more citrus fruits to your diet for a natural vitamin C boost.</p>
              </CardContent>
            </Card>
            <Card className="neo-blur">
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-2">Improve Your Sleep</h3>
                <p className="text-sm text-muted-foreground">Establish a regular sleep schedule and avoid screens 1 hour before bed.</p>
              </CardContent>
            </Card>
            <Card className="neo-blur">
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-2">Mental Wellness Tip</h3>
                <p className="text-sm text-muted-foreground">Try 5 minutes of mindful breathing each morning to reduce stress.</p>
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Dashboard;
