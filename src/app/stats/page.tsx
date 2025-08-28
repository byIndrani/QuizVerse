
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useUserStats from '@/hooks/useUserStats';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, Zap, Award, BookOpen, Loader2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from '@/components/ui/scroll-area';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Badge } from '@/components/ui/badge';

const StatsPage = () => {
  const [userStats, _, isStatsLoading] = useUserStats();
  const { user, loading: isAuthLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthLoading && !user) {
      router.push('/login');
    }
  }, [user, isAuthLoading, router]);

  if (isAuthLoading || isStatsLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
  }
  
  const chartData = userStats.dailyScores.map(ds => ({
    date: new Date(ds.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: ds.score,
    topic: ds.topic || "General",
  })).slice(-30);

  const averageScore = userStats.dailyScores.length > 0 
    ? (userStats.dailyScores.reduce((sum, ds) => sum + ds.score, 0) / userStats.dailyScores.length)
    : 0;

  const uniqueTopics = Array.from(new Set(userStats.dailyScores.map(ds => ds.topic || "General")));

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-primary font-headline flex items-center">
        <BarChart3 className="mr-3 h-8 w-8" /> Your QuizVerse Journey
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Zap className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{userStats.currentStreak} day{userStats.currentStreak === 1 ? "" : "s"}</div>
            <p className="text-xs text-muted-foreground mt-1">Keep it going!</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Best Streak</CardTitle>
            <Award className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{userStats.bestStreak} day{userStats.bestStreak === 1 ? "" : "s"}</div>
            <p className="text-xs text-muted-foreground mt-1">Your personal record!</p>
          </CardContent>
        </Card>
        <Card className="shadow-lg hover:shadow-xl transition-shadow">
           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <TrendingUp className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {userStats.dailyScores.length > 0 ? averageScore.toFixed(0) + "%" : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Based on {userStats.dailyScores.length} tests</p>
          </CardContent>
        </Card>
         <Card className="shadow-lg hover:shadow-xl transition-shadow">
           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Topics Practiced</CardTitle>
            <BookOpen className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {uniqueTopics.length > 0 ? uniqueTopics.length : "0"}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {uniqueTopics.length > 0 ? uniqueTopics.join(', ').substring(0, 25) + (uniqueTopics.join(', ').length > 25 ? '...' : '') : "No topics yet"}
            </p>
          </CardContent>
        </Card>
      </div>
      
      {userStats.dailyScores.length > 0 && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-headline text-primary">Score Progression (Last 30 Tests)</CardTitle>
            <CardDescription>See how your scores have changed over time. Hover over points for topic details.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] sm:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis unit="%" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} domain={[0, 100]}/>
                <Tooltip
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    borderColor: 'hsl(var(--border))',
                    borderRadius: 'var(--radius)'
                  }}
                  labelStyle={{ color: 'hsl(var(--primary))', fontWeight: 'bold' }}
                  formatter={(value, name, props) => [`${value}% (Topic: ${props.payload.topic})`, "Score"]}
                />
                <Legend wrapperStyle={{ fontSize: '14px' }} />
                <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} activeDot={{ r: 6, fill: 'hsl(var(--accent))' }} dot={{fill: 'hsl(var(--primary))'}} name="Score"/>
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl font-headline text-primary">Test History</CardTitle>
          <CardDescription>A log of all your completed tests.</CardDescription>
        </CardHeader>
        <CardContent>
          {userStats.dailyScores.length > 0 ? (
            <ScrollArea className="h-[300px] md:h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[120px] sm:w-[150px]">Date</TableHead>
                    <TableHead>Topic</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...userStats.dailyScores].reverse().map((ds, index) => ( 
                    <TableRow key={index}>
                      <TableCell className="font-medium">{new Date(ds.date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="whitespace-nowrap">{ds.topic || "General"}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold text-primary">{ds.score.toFixed(0)}%</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          ) : (
            <p className="text-muted-foreground text-center py-8">No test history yet. Complete your first test to see your stats!</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default StatsPage;
