'use client';

import { useState, useEffect, useCallback } from 'react';
import { Briefcase, CalendarIcon, ListChecks, Target, Clock, DollarSign, Trash2, Edit, Save, X, PlusCircle, AlertTriangle, Moon, Sun, User } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import SplashScreen from '@/components/splash-screen';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"
import { Label } from '@/components/ui/label';


// In a real app, you would fetch this from your package.json
const appVersion = "0.01";

interface WorkSession {
  id: number;
  startTime: Date;
  endTime: Date | null;
  duration: number; // in seconds
  earnings: number;
}

interface MonthlyNotes {
  [key: string]: string; // Key is 'YYYY-MM'
}

type ActiveTab = 'calendar' | 'goals' | 'wellness' | 'employment';
type Theme = 'light' | 'dark';

function WelcomeScreen({ onSignup }: { onSignup: (username: string) => void }) {
  const [usernameInput, setUsernameInput] = useState('');

  const handleSignup = () => {
    if (usernameInput.trim()) {
      onSignup(usernameInput.trim());
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md shadow-2xl rounded-lg border-2 border-black/5">
        <CardHeader>
          <CardTitle className="text-5xl font-headline font-bold text-center text-foreground/80" style={{ fontFamily: "'Dancing Script', cursive" }}>
            Welcome to BLISS
          </CardTitle>
          <CardDescription className="text-center">
            Your digital notebook for goals, wellness, and planning.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-muted-foreground">Please choose a username to get started.</p>
          <div className="flex w-full items-center space-x-2">
            <Input 
              type="text" 
              placeholder="Username" 
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSignup()}
            />
            <Button onClick={handleSignup}>Get Started</Button>
          </div>
        </CardContent>
         <CardFooter className="text-center text-xs text-muted-foreground justify-center">
            <p>Developed by diego - Version: {appVersion}</p>
        </CardFooter>
      </Card>
    </main>
  );
}


function Dashboard({ username, onUsernameChange }: { username: string, onUsernameChange: (newUsername: string) => void }) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('employment');
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [hourlyWage, setHourlyWage] = useState<string>('25');
  const [isClockedIn, setIsClockedIn] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0); // in seconds
  const [workHistory, setWorkHistory] = useState<WorkSession[]>([]);
  const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
  const [manualTime, setManualTime] = useState({ start: '', end: '' });
  const [manualEntry, setManualEntry] = useState({ date: new Date().toISOString().split('T')[0], start: '', end: '' });
  const [monthlyNotes, setMonthlyNotes] = useState<MonthlyNotes>({});
  const [theme, setTheme] = useState<Theme>('light');
  const [isAccountSettingsOpen, setIsAccountSettingsOpen] = useState(false);
  const [updatedUsername, setUpdatedUsername] = useState(username);

  const currentMonthKey = date ? `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}` : '';

  const { toast } = useToast();

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (isClockedIn && startTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((new Date().getTime() - startTime.getTime()) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isClockedIn, startTime]);

  const handleAccountUpdate = () => {
    if (updatedUsername.trim()) {
      onUsernameChange(updatedUsername.trim());
      setIsAccountSettingsOpen(false);
      toast({ title: "Success", description: "Your username has been updated." });
    } else {
      toast({ title: "Error", description: "Username cannot be empty.", variant: "destructive" });
    }
  };

  const handleClockIn = () => {
    if (parseFloat(hourlyWage) > 0) {
      setIsClockedIn(true);
      setStartTime(new Date());
      setElapsedTime(0);
    } else {
      toast({
        title: 'Invalid Wage',
        description: 'Please enter a valid hourly wage before clocking in.',
        variant: 'destructive',
      });
    }
  };

  const handleClockOut = () => {
    if (!startTime) return;
    const endTime = new Date();
    const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
    const earnings = (duration / 3600) * parseFloat(hourlyWage);

    const newSession: WorkSession = {
      id: Date.now(),
      startTime,
      endTime,
      duration,
      earnings,
    };

    setWorkHistory(prev => [newSession, ...prev].sort((a, b) => b.startTime.getTime() - a.startTime.getTime()));
    setIsClockedIn(false);
    setStartTime(null);
    setElapsedTime(0);
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  const handleDeleteSession = (id: number) => {
    setWorkHistory(prev => prev.filter(session => session.id !== id));
  };

  const handleEditSession = (session: WorkSession) => {
    setEditingSessionId(session.id);
    setManualTime({
        start: session.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
        end: session.endTime?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) || '',
    });
  };

  const handleSaveEdit = (id: number) => {
    const session = workHistory.find(s => s.id === id);
    if (!session) return;
    
    const [startHour, startMinute] = manualTime.start.split(':').map(Number);
    const [endHour, endMinute] = manualTime.end.split(':').map(Number);

    if (isNaN(startHour) || isNaN(startMinute) || isNaN(endHour) || isNaN(endMinute)) {
        toast({ title: 'Invalid Time Format', description: 'Please use HH:MM format.', variant: 'destructive' });
        return;
    }

    const newStartTime = new Date(session.startTime);
    newStartTime.setHours(startHour, startMinute, 0, 0);

    const newEndTime = new Date(session.endTime || session.startTime);
    newEndTime.setHours(endHour, endMinute, 0, 0);
    
    if (newEndTime < newStartTime) {
        toast({ title: 'Invalid Time', description: 'End time cannot be before start time.', variant: 'destructive' });
        return;
    }

    const duration = Math.floor((newEndTime.getTime() - newStartTime.getTime()) / 1000);
    const earnings = (duration / 3600) * parseFloat(hourlyWage);
    
    setWorkHistory(prev => prev.map(s => 
        s.id === id ? { ...s, startTime: newStartTime, endTime: newEndTime, duration, earnings } : s
    ).sort((a, b) => b.startTime.getTime() - a.startTime.getTime()));
    setEditingSessionId(null);
  };

  const handleManualAdd = () => {
    if (!manualEntry.date || !manualEntry.start || !manualEntry.end) {
        toast({ title: 'Missing Information', description: 'Please fill out all fields to add a session.', variant: 'destructive' });
        return;
    }
     if (parseFloat(hourlyWage) <= 0) {
        toast({ title: 'Invalid Wage', description: 'Please set a valid hourly wage first.', variant: 'destructive' });
        return;
    }

    const [startHour, startMinute] = manualEntry.start.split(':').map(Number);
    const [endHour, endMinute] = manualEntry.end.split(':').map(Number);

    if (isNaN(startHour) || isNaN(startMinute) || isNaN(endHour) || isNaN(endMinute)) {
        toast({ title: 'Invalid Time Format', description: 'Please use HH:MM format for time.', variant: 'destructive' });
        return;
    }

    const startTime = new Date(manualEntry.date);
    startTime.setHours(startHour, startMinute, 0, 0);

    const endTime = new Date(manualEntry.date);
    endTime.setHours(endHour, endMinute, 0, 0);

    if (endTime <= startTime) {
        toast({ title: 'Invalid Time Entry', description: 'End time must be after start time.', variant: 'destructive' });
        return;
    }

    const duration = (endTime.getTime() - startTime.getTime()) / 1000;
    const earnings = (duration / 3600) * parseFloat(hourlyWage);

    const newSession: WorkSession = {
        id: Date.now(),
        startTime,
        endTime,
        duration,
        earnings
    };

    setWorkHistory(prev => [newSession, ...prev].sort((a, b) => b.startTime.getTime() - a.startTime.getTime()));
    setManualEntry({ date: new Date().toISOString().split('T')[0], start: '', end: '' }); // Reset form
  };
  
  const handleClearHistory = () => {
    setWorkHistory([]);
    toast({
        title: 'History Cleared',
        description: 'Your work history has been deleted.',
    });
  };

  const handleMonthlyNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!currentMonthKey) return;
    setMonthlyNotes(prev => ({
      ...prev,
      [currentMonthKey]: e.target.value
    }));
  };

  const totalWeeklyEarnings = workHistory.reduce((acc, session) => acc + session.earnings, 0);

  const NavButton = ({ tab, children, label }: { tab: ActiveTab; children: React.ReactNode, label: string }) => (
    <Button
      variant={activeTab === tab ? 'default' : 'ghost'}
      onClick={() => setActiveTab(tab)}
      className="text-xs sm:text-sm p-2 sm:p-2 flex items-center gap-2 data-[state=active]:shadow-inner data-[state=active]:bg-primary/20 data-[state=active]:text-primary-foreground"
    >
      {children}
      <span className="hidden sm:inline">{label}</span>
    </Button>
  );

  return (
    <main className="flex min-h-screen flex-col items-center justify-start p-2 sm:p-4 md:p-8 font-body bg-background">
       <Dialog open={isAccountSettingsOpen} onOpenChange={setIsAccountSettingsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Account Settings</DialogTitle>
            <DialogDescription>
              Update your contact information here.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="username" className="text-right">
                Username
              </Label>
              <Input
                id="username"
                value={updatedUsername}
                onChange={(e) => setUpdatedUsername(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={handleAccountUpdate}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Card className="w-full max-w-5xl shadow-2xl rounded-lg border-2 border-black/5 bg-card">
        <CardHeader className="pb-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CardTitle className="text-5xl font-headline font-bold text-foreground/80" style={{ fontFamily: "'Dancing Script', cursive" }}>
                  BLISS
              </CardTitle>
               <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
                  <Sun className="h-6 w-6 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-6 w-6 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              </Button>
            </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2 text-sm font-medium">
                    <User className="size-4" />
                    {username}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onSelect={() => setIsAccountSettingsOpen(true)}>
                    Account Settings
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            <div className="flex flex-wrap justify-center gap-1 sm:gap-2">
                <NavButton tab="calendar" label="Calendar"><CalendarIcon className="size-4" /></NavButton>
                <NavButton tab="goals" label="Goals"><Target className="size-4" /></NavButton>
                <NavButton tab="wellness" label="Wellness"><ListChecks className="size-4" /></NavButton>
                <NavButton tab="employment" label="Employment"><Briefcase className="size-4" /></NavButton>
            </div>
        </CardHeader>
        <CardContent>
          <div className="mt-4 border-t-2 border-dashed border-border pt-4">
            {activeTab === 'calendar' && (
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
                        <CardHeader className="p-0">
                          <CardTitle className="font-headline text-2xl text-foreground/80">
                              Monthly Notes
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0 mt-4">
                          <Textarea
                            placeholder="Write your notes for the month here..."
                            className="ruled-paper h-80 p-2 text-lg"
                            value={monthlyNotes[currentMonthKey] || ''}
                            onChange={handleMonthlyNotesChange}
                            disabled={!date}
                          />
                        </CardContent>
                      </Card>
                  </div>
              </div>
            )}

            {activeTab === 'goals' && (
               <Card className="border-none shadow-none bg-transparent">
                <CardHeader className="p-0">
                  <CardTitle className="font-headline text-2xl text-foreground/80">My Goals</CardTitle>
                </CardHeader>
                <CardContent className="p-0 mt-4">
                  <Textarea
                    placeholder=""
                    className="ruled-paper h-80 p-2 text-lg"
                  />
                </CardContent>
              </Card>
            )}

            {activeTab === 'wellness' && (
              <Card className="border-none shadow-none bg-transparent">
                <CardHeader className="p-0">
                  <CardTitle className="font-headline text-2xl text-foreground/80">My Wellness Plan</CardTitle>
                </CardHeader>
                <CardContent className="p-0 mt-4">
                  <Textarea
                    placeholder=""
                    className="ruled-paper h-80 p-2 text-lg"
                  />
                </CardContent>
              </Card>
            )}

            {activeTab === 'employment' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Wage Calculator</CardTitle>
                      <CardDescription>Enter your hourly wage and clock in to start tracking.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-2">
                         <DollarSign className="size-5 text-muted-foreground" />
                         <Input 
                          type="number" 
                          placeholder="Hourly Wage" 
                          value={hourlyWage}
                          onChange={(e) => setHourlyWage(e.target.value)}
                          disabled={isClockedIn}
                          className="max-w-xs"
                         />
                      </div>
                       <div className="flex gap-2">
                        <Button onClick={handleClockIn} disabled={isClockedIn} className="w-full">Clock In</Button>
                        <Button onClick={handleClockOut} disabled={!isClockedIn} variant="destructive" className="w-full">Clock Out</Button>
                      </div>
                    </CardContent>
                  </Card>
                  {isClockedIn && (
                     <Card className="bg-primary/10 border-primary/50">
                      <CardHeader>
                        <CardTitle>Current Session</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4 text-center">
                        <div className="flex items-center justify-center gap-4">
                            <Clock className="size-8 text-primary" />
                            <p className="text-4xl font-bold font-mono tracking-wider">{formatTime(elapsedTime)}</p>
                        </div>
                        <div className="flex items-center justify-center gap-4">
                          <DollarSign className="size-8 text-primary" />
                          <p className="text-4xl font-bold font-mono tracking-wider">{formatCurrency((elapsedTime / 3600) * parseFloat(hourlyWage))}</p>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                   <Card>
                    <CardHeader>
                      <CardTitle>Add a Session Manually</CardTitle>
                      <CardDescription>Forgot to clock in? Add your session here.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                              <label className="text-sm font-medium">Date</label>
                              <Input type="date" value={manualEntry.date} onChange={e => setManualEntry(m => ({...m, date: e.target.value}))} />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                              <div>
                                  <label className="text-sm font-medium">Start</label>
                                  <Input type="time" value={manualEntry.start} onChange={e => setManualEntry(m => ({...m, start: e.target.value}))} />
                              </div>
                              <div>
                                  <label className="text-sm font-medium">End</label>
                                  <Input type="time" value={manualEntry.end} onChange={e => setManualEntry(m => ({...m, end: e.target.value}))} />
                              </div>
                          </div>
                      </div>
                      <Button onClick={handleManualAdd} className="w-full mt-4"><PlusCircle /> Add Session</Button>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                       <Textarea
                          placeholder="Write your employment notes here..."
                          className="ruled-paper h-40 p-2 text-lg"
                        />
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-6">
                  <Card>
                      <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                          <CardTitle>Work History</CardTitle>
                          <CardDescription>A log of your work sessions for the week.</CardDescription>
                        </div>
                         <AlertDialog>
                            <AlertDialogTrigger asChild>
                               <Button variant="outline" size="sm" disabled={workHistory.length === 0}><Trash2 className="mr-2 h-4 w-4" /> Clear History</Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle><AlertTriangle className="inline-block mr-2 text-destructive" />Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete your work history for the week.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleClearHistory}>Yes, delete it</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                      </CardHeader>
                      <CardContent>
                        <div className="max-h-80 overflow-y-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Time</TableHead>
                                <TableHead>Duration</TableHead>
                                <TableHead>Earned</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {workHistory.length === 0 && (
                                  <TableRow>
                                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">No sessions yet.</TableCell>
                                  </TableRow>
                              )}
                              {workHistory.map(session => (
                                <TableRow key={session.id}>
                                  {editingSessionId === session.id ? (
                                      <>
                                          <TableCell colSpan={2}>
                                              <div className="flex items-center gap-1">
                                              <Input type="time" value={manualTime.start} onChange={(e) => setManualTime(t => ({...t, start: e.target.value}))} className="h-8 w-24"/>
                                              <span>-</span>
                                              <Input type="time" value={manualTime.end} onChange={(e) => setManualTime(t => ({...t, end: e.target.value}))} className="h-8 w-24"/>
                                              </div>
                                          </TableCell>
                                          <TableCell>{formatTime(session.duration)}</TableCell>
                                          <TableCell>{formatCurrency(session.earnings)}</TableCell>
                                          <TableCell className="text-right">
                                              <Button variant="ghost" size="icon" onClick={() => handleSaveEdit(session.id)}><Save className="size-4"/></Button>
                                              <Button variant="ghost" size="icon" onClick={() => setEditingSessionId(null)}><X className="size-4"/></Button>
                                          </TableCell>
                                      </>
                                  ) : (
                                      <>
                                          <TableCell>{session.startTime.toLocaleDateString([], { month: '2-digit', day: '2-digit' })}</TableCell>
                                          <TableCell>{session.startTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {session.endTime?.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</TableCell>
                                          <TableCell>{formatTime(session.duration)}</TableCell>
                                          <TableCell>{formatCurrency(session.earnings)}</TableCell>
                                          <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={() => handleEditSession(session)}><Edit className="size-4"/></Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDeleteSession(session.id)}><Trash2 className="size-4"/></Button>
                                          </TableCell>
                                      </>
                                  )}
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </CardContent>
                      <CardFooter className="justify-end font-bold text-lg">
                          Total Weekly Earnings: {formatCurrency(totalWeeklyEarnings)}
                      </CardFooter>
                  </Card>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      <div className="w-full text-center text-xs text-muted-foreground mt-4">
        <p>Developed by diego - Version: {appVersion}</p>
      </div>
    </main>
  );
}


export default function Home() {
  const [showSplash, setShowSplash] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    const savedUsername = localStorage.getItem('bliss-username');
    if (savedUsername) {
      setUsername(savedUsername);
    }
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2000); // Should match the animation duration in splash-screen.tsx
    return () => clearTimeout(timer);
  }, []);

  const handleUsernameChange = (newUsername: string) => {
    localStorage.setItem('bliss-username', newUsername);
    setUsername(newUsername);
  };
  
  if (!mounted) {
    return null;
  }

  if (showSplash) {
    return <SplashScreen />;
  }
  
  if (!username) {
    return <WelcomeScreen onSignup={handleUsernameChange} />;
  }

  return <Dashboard username={username} onUsernameChange={handleUsernameChange} />;
}
