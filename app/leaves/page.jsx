'use client';

import MainLayout from '@/components/layout/MainLayout';
import { Card, Table, Button, Modal, Form, Select, Input, DatePicker, Tag, Space, Tabs, Typography, Row, Col, Empty, Statistic } from 'antd';
import SharedTable from '@/components/ui/shared-table';
import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addLeaveRequest, approveLeave, rejectLeave } from '@/redux/slices/leavesSlice';
import { addNotification } from '@/redux/slices/notificationsSlice';
import { PlusOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { formatDateRange } from '@/utils/dateUtils';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

export default function LeavesPage() {
  const dispatch = useDispatch();
  const leaves = useSelector((state) => state.leaves.leaves);
  const employees = useSelector((state) => state.employees.employees);
  const role = useSelector((state) => state.auth.role);

  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [form] = Form.useForm();

  const pendingLeaves = leaves.filter((l) => l.status === 'pending');
  const approvedLeaves = leaves.filter((l) => l.status === 'approved');
  const rejectedLeaves = leaves.filter((l) => l.status === 'rejected');

  const handleCreateLeaveRequest = (values) => {
    const newLeave = {
      id: `leave-${Date.now()}`,
      employeeId: values.employeeId,
      employeeName: employees.find((e) => e.id === values.employeeId)?.name || '',
      leaveType: values.leaveType,
      startDate: values.dateRange[0].format('yyyy-MM-dd'),
      endDate: values.dateRange[1].format('yyyy-MM-dd'),
      reason: values.reason,
      status: 'pending',
      appliedDate: new Date().toISOString().split('T')[0],
      comments: '',
    };

    dispatch(addLeaveRequest(newLeave));
    dispatch(addNotification({
      id: `notif-${Date.now()}`,
      type: 'leave_request',
      title: 'Leave Request Submitted',
      message: `Leave request from ${newLeave.employeeName} for ${newLeave.leaveType}`,
      read: false,
      timestamp: new Date().toISOString(),
      link: '/leaves',
    }));

    setModalOpen(false);
    form.resetFields();
  };

  const handleApproveLeave = (leaveId, employeeName) => {
    dispatch(approveLeave(leaveId));
    dispatch(addNotification({
      id: `notif-${Date.now()}`,
      type: 'leave_approved',
      title: 'Leave Approved',
      message: `Leave request from ${employeeName} has been approved`,
      read: false,
      timestamp: new Date().toISOString(),
      link: '/leaves',
    }));
  };

  const handleRejectLeave = (leaveId, employeeName) => {
    Modal.confirm({
      title: 'Reject Leave Request',
      content: 'Are you sure you want to reject this leave request?',
      okText: 'Reject',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk() {
        dispatch(rejectLeave(leaveId));
        dispatch(addNotification({
          id: `notif-${Date.now()}`,
          type: 'leave_rejected',
          title: 'Leave Rejected',
          message: `Leave request from ${employeeName} has been rejected`,
          read: false,
          timestamp: new Date().toISOString(),
          link: '/leaves',
        }));
      },
    });
  };

  const getLeavesByStatus = (status) => {
    if (status === 'all') return leaves;
    return leaves.filter((l) => l.status === status);
  };

  const columns = [
    {
      title: 'Employee',
      dataIndex: 'employeeName',
      key: 'employeeName',
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: 'Leave Type',
      dataIndex: 'leaveType',
      key: 'leaveType',
      render: (type) => {
        const colors = {
          'Sick Leave': 'red',
          'Vacation': 'green',
          'Personal': 'blue',
          'Emergency': 'orange',
        };
        return <Tag color={colors[type]}>{type}</Tag>;
      },
    },
    {
      title: 'Date Range',
      dataIndex: 'startDate',
      key: 'dateRange',
      render: (_, record) => formatDateRange(record.startDate, record.endDate),
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      key: 'reason',
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = { pending: 'gold', approved: 'green', rejected: 'red' };
        return <Tag color={colors[status]}>{status.toUpperCase()}</Tag>;
      },
    },
    ...(role === 'manager'
      ? [
        {
          title: 'Actions',
          key: 'actions',
          render: (_, record) => {
            if (record.status !== 'pending') return '-';
            return (
              <Space>
                <Button
                  type="link"
                  size="small"
                  icon={<CheckOutlined />}
                  onClick={() => handleApproveLeave(record.id, record.employeeName)}
                >
                  Approve
                </Button>
                <Button
                  type="link"
                  size="small"
                  danger
                  icon={<CloseOutlined />}
                  onClick={() => handleRejectLeave(record.id, record.employeeName)}
                >
                  Reject
                </Button>
              </Space>
            );
          },
        },
      ]
      : []),
  ];

  const currentTabLeaves = getLeavesByStatus(activeTab);

  return (
    <MainLayout>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Leave Management</Title>
        <Text type="secondary">Manage leave requests and approvals</Text>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Pending Requests"
              value={pendingLeaves.length}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Approved Leaves"
              value={approvedLeaves.length}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Rejected Leaves"
              value={rejectedLeaves.length}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              form.resetFields();
              setModalOpen(true);
            }}
          >
            Request Leave
          </Button>
        }
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'all',
              label: `All (${leaves.length})`,
              children: (
                <SharedTable
                  dataSource={currentTabLeaves}
                  columns={columns}
                  pagination={{ pageSize: 10 }}
                  rowKey="id"
                  scroll={{ x: true }}
                />
              ),
            },
            {
              key: 'pending',
              label: `Pending (${pendingLeaves.length})`,
              children: (
                <SharedTable
                  dataSource={currentTabLeaves}
                  columns={columns}
                  pagination={{ pageSize: 10 }}
                  rowKey="id"
                  scroll={{ x: true }}
                />
              ),
            },
            {
              key: 'approved',
              label: `Approved (${approvedLeaves.length})`,
              children: (
                <SharedTable
                  dataSource={currentTabLeaves}
                  columns={columns}
                  pagination={{ pageSize: 10 }}
                  rowKey="id"
                  scroll={{ x: true }}
                />
              ),
            },
            {
              key: 'rejected',
              label: `Rejected (${rejectedLeaves.length})`,
              children: (
                <SharedTable
                  dataSource={currentTabLeaves}
                  columns={columns}
                  pagination={{ pageSize: 10 }}
                  rowKey="id"
                  scroll={{ x: true }}
                />
              ),
            },
          ]}
        />
      </Card>

      <Modal
        title="Request Leave"
        open={modalOpen}
        onOk={form.submit}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateLeaveRequest}
        >
          <Form.Item
            name="employeeId"
            label="Employee"
            rules={[{ required: true }]}
          >
            <Select
              placeholder="Select employee"
              options={employees.map((e) => ({
                label: e.name,
                value: e.id,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="leaveType"
            label="Leave Type"
            rules={[{ required: true }]}
          >
            <Select
              placeholder="Select leave type"
              options={[
                { label: 'Sick Leave', value: 'Sick Leave' },
                { label: 'Vacation', value: 'Vacation' },
                { label: 'Personal', value: 'Personal' },
                { label: 'Emergency', value: 'Emergency' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="dateRange"
            label="Date Range"
            rules={[{ required: true }]}
          >
            <DatePicker.RangePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="reason"
            label="Reason"
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={3} placeholder="Provide reason for leave" />
          </Form.Item>
        </Form>
      </Modal>
    </MainLayout>
  );
}
