'use client';

import MainLayout from '@/components/layout/MainLayout';
import { Card, Row, Col, Table, Tag, Button, DatePicker, Space, Typography, Statistic, Select } from 'antd';
import SharedTable from '@/components/ui/shared-table';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useSelector } from 'react-redux';
import { useState } from 'react';
import { DownloadOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export default function OvertimePage() {
  const shifts = useSelector((state) => state.shifts.shifts);
  const employees = useSelector((state) => state.employees.employees);
  const [departmentFilter, setDepartmentFilter] = useState(null);

  const departments = [...new Set(employees.map((e) => e.department))];

  const calculateEmployeeOvertime = () => {
    const overtimeData = {};

    employees.forEach((emp) => {
      const empShifts = shifts.filter((s) => s.employeeId === emp.id);
      let totalHours = 0;

      empShifts.forEach((shift) => {
        const [startHour] = shift.startTime.split(':').map(Number);
        const [endHour] = shift.endTime.split(':').map(Number);
        let hours = endHour - startHour;
        if (hours < 0) hours += 24;
        totalHours += hours;
      });

      const overtimeHours = Math.max(0, totalHours - 160);

      overtimeData[emp.id] = {
        employeeId: emp.id,
        employeeName: emp.name,
        department: emp.department,
        regularHours: 160,
        totalHours,
        overtimeHours,
        overtimePercentage: totalHours > 0 ? ((overtimeHours / totalHours) * 100).toFixed(2) : 0,
      };
    });

    return Object.values(overtimeData);
  };

  const allOvertimeData = calculateEmployeeOvertime();
  const filteredOvertimeData = departmentFilter
    ? allOvertimeData.filter((d) => d.department === departmentFilter)
    : allOvertimeData;

  const totalOvertimeHours = filteredOvertimeData.reduce((sum, emp) => sum + emp.overtimeHours, 0);
  const avgOvertimePerEmployee = filteredOvertimeData.length > 0
    ? (totalOvertimeHours / filteredOvertimeData.length).toFixed(2)
    : 0;

  const chartData = filteredOvertimeData
    .sort((a, b) => b.overtimeHours - a.overtimeHours)
    .slice(0, 10)
    .map((emp) => ({
      name: emp.employeeName,
      overtime: emp.overtimeHours,
      regular: emp.regularHours,
    }));

  const weeklyTrendData = [
    { week: 'Week 1', overtime: 12 },
    { week: 'Week 2', overtime: 18 },
    { week: 'Week 3', overtime: 15 },
    { week: 'Week 4', overtime: 22 },
    { week: 'Week 5', overtime: 19 },
    { week: 'Week 6', overtime: 25 },
    { week: 'Week 7', overtime: 21 },
    { week: 'Week 8', overtime: 28 },
  ];

  const columns = [
    {
      title: 'Employee',
      dataIndex: 'employeeName',
      key: 'employeeName',
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: 'Department',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: 'Regular Hours',
      dataIndex: 'regularHours',
      key: 'regularHours',
      render: (hours) => <Text>{hours} hrs</Text>,
    },
    {
      title: 'Total Hours',
      dataIndex: 'totalHours',
      key: 'totalHours',
      render: (hours) => <Text>{hours} hrs</Text>,
    },
    {
      title: 'Overtime Hours',
      dataIndex: 'overtimeHours',
      key: 'overtimeHours',
      render: (hours) => (
        <Text strong style={{ color: hours > 20 ? '#f5222d' : hours > 10 ? '#faad14' : '#52c41a' }}>
          {hours} hrs
        </Text>
      ),
      sorter: (a, b) => a.overtimeHours - b.overtimeHours,
    },
    {
      title: 'Overtime %',
      dataIndex: 'overtimePercentage',
      key: 'overtimePercentage',
      render: (pct) => (
        <Tag color={pct > 15 ? 'red' : pct > 8 ? 'orange' : 'green'}>
          {pct}%
        </Tag>
      ),
    },
  ];

  const handleExportCSV = () => {
    const csv = [
      ['Employee', 'Department', 'Regular Hours', 'Total Hours', 'Overtime Hours', 'Overtime %'],
      ...filteredOvertimeData.map((emp) => [
        emp.employeeName,
        emp.department,
        emp.regularHours,
        emp.totalHours,
        emp.overtimeHours,
        emp.overtimePercentage,
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'overtime_report.csv';
    a.click();
  };

  return (
    <MainLayout>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Overtime Reports</Title>
        <Text type="secondary">Track and analyze overtime hours</Text>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Total Overtime Hours"
              value={totalOvertimeHours}
              suffix="hrs"
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Average per Employee"
              value={parseFloat(avgOvertimePerEmployee)}
              suffix="hrs"
              precision={2}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="High Overtime (>20hrs)"
              value={filteredOvertimeData.filter((d) => d.overtimeHours > 20).length}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Overtime by Employee (Top 10)">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="overtime" fill="#f5222d" name="Overtime Hours" />
                <Bar dataKey="regular" fill="var(--primary-color, #526bb1)" name="Regular Hours" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title="Overtime Trend (8 Weeks)">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={weeklyTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="overtime"
                  stroke="#f5222d"
                  name="Overtime Hours"
                  dot={{ fill: '#f5222d', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Card
        title="Overtime Details"
        extra={
          <Space>
            <Select
              placeholder="Filter by department"
              value={departmentFilter}
              onChange={setDepartmentFilter}
              allowClear
              style={{ width: 200 }}
              options={[
                { label: 'All Departments', value: null },
                ...departments.map((d) => ({ label: d, value: d })),
              ]}
            />
            <Button
              icon={<DownloadOutlined />}
              onClick={handleExportCSV}
            >
              Export CSV
            </Button>
          </Space>
        }
      >
        <SharedTable
          dataSource={filteredOvertimeData}
          columns={columns}
          pagination={{ pageSize: 10 }}
          rowKey="employeeId"
          scroll={{ x: true }}
        />
      </Card>
    </MainLayout>
  );
}
