import { AuthProvider } from '@/context/AuthContext';
import { DialogProvider } from '@/components/Dialog';
import './globals.css';

export const metadata = { title: 'CMS Website Builder', description: 'Multi-user website builder' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">
        <AuthProvider><DialogProvider>{children}</DialogProvider></AuthProvider>
      </body>
    </html>
  );
}
