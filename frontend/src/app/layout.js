import { AuthProvider } from '@/context/AuthContext';
import { DialogProvider } from '@/components/Dialog';
import { ToastProvider } from '@/components/Toast';
import './globals.css';

export const metadata = { title: 'CMS Website Builder', description: 'Multi-user website builder' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-white text-black antialiased">
        <AuthProvider><DialogProvider><ToastProvider>{children}</ToastProvider></DialogProvider></AuthProvider>
      </body>
    </html>
  );
}
