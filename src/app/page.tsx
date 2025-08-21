'use client';

import { useState, useEffect } from 'react';
import { Briefcase, CalendarIcon, ListChecks, Target } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import SplashScreen from '@/components/splash-screen';

// In a real app, you would fetch this from your package.json
const appVersion = "0.01";

export default function Home() {
  const [showSplash, setShowSplash] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [date, setDate] = useState<Date | undefined>(new Date());

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 8000); // Should match the animation duration in splash-screen.tsx
    return () => clearTimeout(timer);
  }, []);

  if (!mounted) {
    return null;
  }

  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8 font-body">
      <div className="absolute top-4 text-center text-xs text-muted-foreground">
        <p>Developed by diego</p>
        <p>Version: {appVersion}</p>
      </div>
      <Card className="w-full max-w-4xl shadow-2xl rounded-lg border-2 border-black/5 bg-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-center text-5xl font-headline font-bold text-foreground/80" style={{ fontFamily: "'Dancing Script', cursive" }}>
            BLISS
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="calendar" className="w-full">
            <TabsList className="grid w-full grid-cols-4 sm:grid-cols-4 h-auto bg-transparent p-0 gap-2">
              <TabsTrigger value="calendar" className="text-xs sm:text-sm py-2.5 flex items-center gap-2 data-[state=active]:shadow-inner data-[state=active]:bg-primary/20 data-[state=active]:text-primary-foreground"><CalendarIcon className="size-4" /> Calendar</TabsTrigger>
              <TabsTrigger value="goals" className="text-xs sm:text-sm py-2.5 flex items-center gap-2 data-[state=active]:shadow-inner data-[state=active]:bg-primary/20 data-[state=active]:text-primary-foreground"><Target className="size-4" /> Goals</TabsTrigger>
              <TabsTrigger value="wellness" className="text-xs sm:text-sm py-2.5 flex items-center gap-2 data-[state=active]:shadow-inner data-[state=active]:bg-primary/20 data-[state=active]:text-primary-foreground"><ListChecks className="size-4" /> Wellness</TabsTrigger>
              <TabsTrigger value="employment" className="text-xs sm:text-sm py-2.5 flex items-center gap-2 data-[state=active]:shadow-inner data-[state=active]:bg-primary/20 data-[state=active]:text-primary-foreground"><Briefcase className="size-4" /> Employment</TabsTrigger>
            </TabsList>

            <div className="mt-4 border-t-2 border-dashed border-border pt-4">
              <TabsContent value="calendar">
                <div className="grid md:grid-cols-2 gap-8">
                    <div className="flex justify-center">
                        <Calendar
                          mode="single"
                          selected={date}
                          onSelect={setDate}
                          className="rounded-md"
                           classNames={{
                            head_cell: "text-muted-foreground font-semibold text-sm",
                            cell: "text-center text-sm p-0 relative [&:has([aria-selected])]:bg-primary/20 first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                            day: "h-10 w-10 p-0 font-normal aria-selected:opacity-100",
                            day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                            day_today: "bg-accent/50 text-accent-foreground",
                          }}
                        />
                    </div>
                    <div>
                         <Card className="border-none shadow-none bg-transparent">
                          <CardHeader>
                            <CardTitle className="font-headline text-2xl text-foreground/80">
                                {date ? `Notes for ${date.toLocaleDateString()}` : 'Select a date'}
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <Textarea
                              placeholder="Write your notes here..."
                              className="ruled-paper h-80 text-lg"
                            />
                          </CardContent>
                        </Card>
                    </div>
                </div>
              </TabsContent>

              <TabsContent value="goals">
                 <Card className="border-none shadow-none bg-transparent">
                  <CardHeader>
                    <CardTitle className="font-headline text-2xl text-foreground/80">My Goals</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      placeholder=""
                      className="ruled-paper h-80 text-lg"
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="wellness">
                <Card className="border-none shadow-none bg-transparent">
                  <CardHeader>
                    <CardTitle className="font-headline text-2xl text-foreground/80">My Wellness Plan</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      placeholder=""
                      className="ruled-paper h-80 text-lg"
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="employment">
                <Card className="border-none shadow-none bg-transparent">
                  <CardHeader>
                    <CardTitle className="font-headline text-2xl text-foreground/80">My Employment</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      placeholder=""
                      className="ruled-paper h-80 text-lg"
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </main>
  );
}
