import './globals.css';
import { Inter } from 'next/font/google';
import ReduxProvider from '@/components/ReduxProvider';
import AntdRegistryComponent from '@/components/AntdRegistry';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Shift & Workforce Management System',
  description: 'Comprehensive workforce and shift management solution',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ReduxProvider>
          <AntdRegistryComponent>
            {children}
          </AntdRegistryComponent>
        </ReduxProvider>
      </body>
    </html>
  );
}
