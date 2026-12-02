import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/providers';
export const metadata:Metadata={title:'Trader Bridge | Admin',description:'Trader Bridge administration console'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><body><Providers>{children}</Providers></body></html>}
