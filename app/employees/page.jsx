'use client';

import MainLayout from '@/components/layout/MainLayout';
import { Card, Table, Button, Input, Select, Tag, Space, Avatar, Modal, Form, Row, Col, Typography, Drawer } from 'antd';
import SharedTable from '@/components/ui/shared-table';
import { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateEmployee, setSelectedEmployee } from '@/redux/slices/employeesSlice';
import { PlusOutlined, EditOutlined, UserOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export default function EmployeesPage() {
  const dispatch = useDispatch();
  const employees = useSelector((state) => state.employees.employees);
  const shifts = useSelector((state) => state.shifts.shifts);

  const [searchText, setSearchText] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState(null);
  const [roleFilter, setRoleFilter] = useState(null);
  const [selectedEmployee, setSelectedEmployeeLocal] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form] = Form.useForm();

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch =
        emp.name.toLowerCase().includes(searchText.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchText.toLowerCase());

      const matchesDepartment = !departmentFilter || emp.department === departmentFilter;
      const matchesRole = !roleFilter || emp.role === roleFilter;

      return matchesSearch && matchesDepartment && matchesRole;
    });
  }, [employees, searchText, departmentFilter, roleFilter]);

  const departments = [...new Set(employees.map((e) => e.department))];
  const roles = [...new Set(employees.map((e) => e.role))];

  const handleViewProfile = (employee) => {
    setSelectedEmployeeLocal(employee);
    dispatch(setSelectedEmployee(employee));
    setDrawerOpen(true);
  };

  const handleEditEmployee = (employee) => {
    form.setFieldsValue(employee);
    setSelectedEmployeeLocal(employee);
  };

  const columns = [
    {
      title: 'Employee',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space>
          <Avatar src={record.avatar} icon={<UserOutlined />} />
          <div>
            <Text strong>{text}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.employeeId}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => {
        const colors = {
          Manager: 'blue',
          Supervisor: 'green',
          Staff: 'default',
          'Part-time': 'orange',
        };
        return <Tag color={colors[role]}>{role}</Tag>;
      },
    },
    {
      title: 'Department',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = { Available: 'green', Working: 'blue', 'On Leave': 'orange' };
        return <Tag color={colors[status]}>{status}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            size="small"
            onClick={() => handleViewProfile(record)}
          >
            View
          </Button>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditEmployee(record)}
          />
        </Space>
      ),
    },
  ];

  const employeeShifts = selectedEmployee
    ? shifts.filter((s) => s.employeeId === selectedEmployee.id)
    : [];

  const upcomingShifts = employeeShifts
    .filter((s) => new Date(s.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  return (
    <MainLayout>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Employee Management</Title>
        <Text type="secondary">Manage and view employee information</Text>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={8}>
            <Input.Search
              placeholder="Search by name or email"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Select
              placeholder="Filter by department"
              value={departmentFilter}
              onChange={setDepartmentFilter}
              allowClear
              style={{ width: '100%' }}
              options={[
                { label: 'All Departments', value: null },
                ...departments.map((d) => ({ label: d, value: d })),
              ]}
            />
          </Col>
          <Col xs={24} sm={12} lg={8}>
            <Select
              placeholder="Filter by role"
              value={roleFilter}
              onChange={setRoleFilter}
              allowClear
              style={{ width: '100%' }}
              options={[
                { label: 'All Roles', value: null },
                ...roles.map((r) => ({ label: r, value: r })),
              ]}
            />
          </Col>
        </Row>
      </Card>

      <Card>
        <SharedTable
          dataSource={filteredEmployees}
          columns={columns}
          pagination={{ pageSize: 10 }}
          rowKey="id"
          scroll={{ x: true }}
        />
      </Card>

      <Drawer
        title="Employee Profile"
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        width={450}
      >
        {selectedEmployee && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <Avatar
                src={selectedEmployee.avatar}
                icon={<UserOutlined />}
                size={80}
                style={{ marginBottom: 12 }}
              />
              <Title level={3}>{selectedEmployee.name}</Title>
              <Text type="secondary">{selectedEmployee.employeeId}</Text>
            </div>

            <div style={{ marginBottom: 24 }}>
              <Title level={5}>Contact Information</Title>
              <div style={{ marginBottom: 12 }}>
                <Text type="secondary">Email</Text>
                <br />
                <Text>{selectedEmployee.email}</Text>
              </div>
              <div style={{ marginBottom: 12 }}>
                <Text type="secondary">Phone</Text>
                <br />
                <Text>{selectedEmployee.phone}</Text>
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <Title level={5}>Job Information</Title>
              <div style={{ marginBottom: 12 }}>
                <Text type="secondary">Role</Text>
                <br />
                <Tag>{selectedEmployee.role}</Tag>
              </div>
              <div style={{ marginBottom: 12 }}>
                <Text type="secondary">Department</Text>
                <br />
                <Text>{selectedEmployee.department}</Text>
              </div>
              <div style={{ marginBottom: 12 }}>
                <Text type="secondary">Status</Text>
                <br />
                <Tag color={
                  selectedEmployee.status === 'Available' ? 'green' :
                    selectedEmployee.status === 'Working' ? 'blue' : 'orange'
                }>
                  {selectedEmployee.status}
                </Tag>
              </div>
              <div style={{ marginBottom: 12 }}>
                <Text type="secondary">Hire Date</Text>
                <br />
                <Text>{selectedEmployee.hireDate}</Text>
              </div>
            </div>

            <div>
              <Title level={5}>Upcoming Shifts ({upcomingShifts.length})</Title>
              {upcomingShifts.length > 0 ? (
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {upcomingShifts.map((shift) => (
                    <li key={shift.id} style={{ marginBottom: 8, padding: '8px', backgroundColor: '#f5f5f5', borderRadius: 4 }}>
                      <Text strong>{shift.date}</Text>
                      <br />
                      <Text>{shift.startTime} - {shift.endTime}</Text>
                      <br />
                      <Tag color={
                        shift.shiftType === 'day' ? 'blue' :
                          shift.shiftType === 'night' ? 'purple' : 'orange'
                      }>
                        {shift.shiftType.toUpperCase()}
                      </Tag>
                    </li>
                  ))}
                </ul>
              ) : (
                <Text type="secondary">No upcoming shifts</Text>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </MainLayout>
  );
}
