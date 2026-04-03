import type { Metadata } from 'next';
import { Inter, Outfit } from 'next/font/google';
import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import { ThemeProvider } from '@/components/theme-provider';
import { cn } from '@/lib/utils';
import { dark } from '@clerk/themes';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });

const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "pk_test_ZXhwZXJpLW1lbnRhbC1idWlsZC0xMi5jbGVyay5hY2NvdW50cy5kZXYk";

export const metadata: Metadata = {
  title: 'Mini CRM',
  description: 'O CRM Pessoal para Vendedores de Alta Performance.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isEnvConfigured = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && !!process.env.CLERK_SECRET_KEY;

  if (!isEnvConfigured && process.env.NODE_ENV === 'production') {
    return (
      <html lang="pt-BR">
        <body className="flex items-center justify-center min-h-screen bg-slate-950 text-white p-8 font-sans">
          <div className="max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl text-center space-y-6">
            <div className="w-16 h-16 bg-blue-500/20 text-blue-500 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">!</div>
            <h1 className="text-2xl font-bold">Configuração Pendente</h1>
            <p className="text-slate-400">O Mini CRM foi implantado, mas as variáveis de ambiente (Clerk API Keys) ainda não foram configuradas na Vercel.</p>
            <div className="text-left bg-black/50 p-4 rounded-lg text-xs font-mono text-blue-400 border border-blue-500/20">
              Settings {">"} Environment Variables {">"} Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY & CLERK_SECRET_KEY
            </div>
          </div>
        </body>
      </html>
    );
  }

  return (
    <ClerkProvider
      publishableKey={clerkKey}
      appearance={{
        baseTheme: dark,
        variables: { colorPrimary: '#3b82f6' }
      }}
    >
      <html lang="pt-BR" suppressHydrationWarning>
        <body className={cn(
          "min-h-screen bg-background font-sans antialiased",
          inter.variable,
          outfit.variable
        )}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            storageKey="crm-theme"
          >
            {children}
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
