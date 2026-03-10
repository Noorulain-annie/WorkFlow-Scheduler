'use client';

import MainLayout from '@/components/layout/MainLayout';
import ManagerDashboard from '@/components/dashboard/ManagerDashboard';
import EmployeeDashboard from '@/components/dashboard/EmployeeDashboard';
import { useSelector } from 'react-redux';

export default function DashboardPage() {
  const role = useSelector((state) => state.auth.role);

  return (
    <MainLayout>
      {role === 'manager' ? <ManagerDashboard /> : <EmployeeDashboard />}
    </MainLayout>
  );
}
