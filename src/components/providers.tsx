'use client';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {ThemeProvider} from 'next-themes';
import {useState} from 'react';
import {Toaster} from 'sonner';
export function Providers({children}:{children:React.ReactNode}){const [client]=useState(()=>new QueryClient({defaultOptions:{queries:{staleTime:30000,retry:1}}}));return <ThemeProvider attribute="class" defaultTheme="light" enableSystem><QueryClientProvider client={client}>{children}<Toaster position="top-right" richColors/></QueryClientProvider></ThemeProvider>}
