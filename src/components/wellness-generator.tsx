'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Sparkles, Wand2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { generateWellnessTips } from '@/ai/flows/generate-wellness-tips';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

const FormSchema = z.object({
  userProfile: z.string().min(20, {
    message: 'Please tell us a bit more about your lifestyle and habits (at least 20 characters).',
  }),
  specificConcerns: z.string().optional(),
});

type FormValues = z.infer<typeof FormSchema>;

export default function WellnessGenerator() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      userProfile: '',
      specificConcerns: '',
    },
  });

  async function onSubmit(data: FormValues) {
    setLoading(true);
    setResult('');
    try {
      const response = await generateWellnessTips(data);
      if (response && response.wellnessTips) {
        setResult(response.wellnessTips);
      } else {
        throw new Error('Received an empty response from the assistant.');
      }
    } catch (error) {
      console.error('Error generating wellness tips:', error);
      toast({
        variant: 'destructive',
        title: 'Oh no! Something went wrong.',
        description: 'There was a problem with the AI assistant. Please try again later.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-none bg-transparent">
        <CardHeader>
          <CardTitle className="font-headline text-2xl text-foreground/80">AI Wellness Assistant</CardTitle>
          <CardDescription>
            Get personalized wellness tips from our AI assistant. Describe your lifestyle, habits, and any concerns below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="userProfile"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-headline font-semibold">Your Profile</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., I'm a 30-year-old software developer who sits most of the day. I try to eat healthy but often skip breakfast. I want to have more energy."
                        className="resize-none h-32"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="specificConcerns"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-headline font-semibold">Specific Concerns (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Trouble sleeping, stress from work, healthier snack ideas..."
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={loading} className="w-full sm:w-auto">
                {loading ? (
                  <>
                    <Wand2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Get My Tips
                  </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      {result && (
        <Card className="bg-primary/10 border-primary/20 border-dashed">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline text-2xl text-primary-foreground">
                    <Sparkles />
                    Your Personalized Wellness Tips
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap font-body">
                    {result}
                </div>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
