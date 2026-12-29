import type { Metadata, Viewport } from 'next';
import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import { MARCA } from '@/marca';
import './globals.css';

export const metadata: Metadata = { title: { default: MARCA.nombre, template: `%s | ${MARCA.nombre}` }, description: MARCA.descripcion };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };
export default function Raiz({ children }: { children: ReactNode }) {
  return <html lang="es" suppressHydrationWarning><body><ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>{children}<Toaster position="top-center" toastOptions={{ style: { background: 'var(--panel)', color: 'var(--tinta)', border: '1px solid var(--linea)', borderRadius: 'var(--radio)', fontFamily: 'inherit', fontSize: '0.9375rem' } }} /></ThemeProvider></body></html>;
}
