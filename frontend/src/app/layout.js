import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

export const metadata = { title: 'CMS Website Builder', description: 'Multi-user website builder' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
