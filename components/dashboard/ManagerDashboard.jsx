'use client';

import { Row, Col, Card, Statistic, Button, Table, Tag, Timeline, Space, Typography, Progress } from 'antd';
import SharedTable from '@/components/ui/shared-table';
import {
  TeamOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  WarningOutlined,
  PlusOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { getNextSevenDays } from '@/utils/dateUtils';

const { Title, Text } = Typography;

export default function ManagerDashboard() {
  const router = useRouter();
  const employees = useSelector((state) => state.employees.employees);
  const shifts = useSelector((state) => state.shifts.shifts);
  const leaves = useSelector((state) => state.leaves.leaves);
  const conflicts = useSelector((state) => state.conflicts.conflicts);

  const today = format(new Date(), 'yyyy-MM-dd');
  const activeShiftsToday = shifts.filter((s) => s.date === today);
  const pendingLeaves = leaves.filter((l) => l.status === 'pending');

  const nextSevenDays = getNextSevenDays();
  const upcomingShifts = shifts
    .filter((s) => {
      const shiftDate = new Date(s.date);
      return shiftDate >= new Date() && shiftDate <= nextSevenDays[6];
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 10);

  const recentActivities = [
    {
      time: '2 hours ago',
      activity: 'New leave request from Lisa Anderson',
      color: 'blue',
    },
    {
      time: '5 hours ago',
      activity: 'Shift conflict detected for Jennifer Garcia',
      color: 'red',
    },
    {
      time: 'Yesterday',
      activity: 'Approved vacation request for David Brown',
      color: 'green',
    },
    {
      time: '2 days ago',
      activity: 'Created 15 new shifts for next week',
      color: 'blue',
    },
  ];

  const columns = [
    {
      title: 'Employee',
      dataIndex: 'employeeName',
      key: 'employeeName',
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      render: (date) => format(new Date(date), 'MMM dd, yyyy'),
    },
    {
      title: 'Time',
      dataIndex: 'startTime',
      key: 'time',
      render: (_, record) => `${record.startTime} - ${record.endTime}`,
    },
    {
      title: 'Shift Type',
      dataIndex: 'shiftType',
      key: 'shiftType',
      render: (type) => {
        const colors = { day: 'blue', night: 'purple', rotation: 'orange' };
        return <Tag color={colors[type]}>{type.toUpperCase()}</Tag>;
      },
    },
    {
      title: 'Department',
      dataIndex: 'department',
      key: 'department',
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Manager Dashboard</Title>
        <Text type="secondary">Overview of workforce and shift management</Text>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Employees"
              value={employees.length}
              prefix={<TeamOutlined />}
              valueStyle={{ color: 'var(--primary-color, #526bb1)' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card
            hoverable
            onClick={() => router.push('/calendar')}
            style={{ cursor: 'pointer' }}
          >
            <Statistic
              title="Active Shifts Today"
              value={activeShiftsToday.length}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card
            hoverable
            onClick={() => router.push('/leaves')}
            style={{ cursor: 'pointer' }}
          >
            <Statistic
              title="Pending Leave Requests"
              value={pendingLeaves.length}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card
            hoverable
            onClick={() => router.push('/calendar')}
            style={{ cursor: 'pointer' }}
          >
            <Statistic
              title="Shift Conflicts"
              value={conflicts.length}
              prefix={<WarningOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card
            title="Upcoming Shifts (Next 7 Days)"
            extra={
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => router.push('/calendar')}
              >
                Create Shift
              </Button>
            }
          >
            <SharedTable
              dataSource={upcomingShifts}
              columns={columns}
              pagination={false}
              rowKey="id"
              scroll={{ x: true }}
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="Quick Actions" style={{ marginBottom: 16 }}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Button
                type="primary"
                block
                icon={<PlusOutlined />}
                onClick={() => router.push('/calendar')}
              >
                Create New Shift
              </Button>
              <Button
                block
                icon={<EyeOutlined />}
                onClick={() => router.push('/calendar')}
              >
                View All Conflicts
              </Button>
              <Button
                block
                icon={<FileTextOutlined />}
                onClick={() => router.push('/leaves')}
              >
                Approve Leaves
              </Button>
            </Space>
          </Card>

          <Card title="Recent Activity">
            <Timeline
              items={recentActivities.map((activity) => ({
                color: activity.color,
                children: (
                  <div>
                    <Text>{activity.activity}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {activity.time}
                    </Text>
                  </div>
                ),
              }))}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} md={8}>
          <Card title="Shift Distribution">
            <div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text>Day Shifts</Text>
                  <Text strong>45%</Text>
                </div>
                <Progress percent={45} strokeColor="#3B82F6" />
              </div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text>Night Shifts</Text>
                  <Text strong>30%</Text>
                </div>
                <Progress percent={30} strokeColor="#7C3AED" />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text>Rotation Shifts</Text>
                  <Text strong>25%</Text>
                </div>
                <Progress percent={25} strokeColor="#F59E0B" />
              </div>
            </div>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card title="Department Coverage">
            <Space direction="vertical" style={{ width: '100%' }} size="small">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text>Sales</Text>
                  <Text strong>90%</Text>
                </div>
                <Progress percent={90} strokeColor="#52c41a" showInfo={false} />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text>Operations</Text>
                  <Text strong>85%</Text>
                </div>
                <Progress percent={85} strokeColor="var(--primary-color, #526bb1)" showInfo={false} />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text>Support</Text>
                  <Text strong>75%</Text>
                </div>
                <Progress percent={75} strokeColor="#faad14" showInfo={false} />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Text>IT</Text>
                  <Text strong>95%</Text>
                </div>
                <Progress percent={95} strokeColor="#52c41a" showInfo={false} />
              </div>
            </Space>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card title="Employee Status">
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <div>
                <Text type="secondary">Available</Text>
                <div style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
                  <Title level={2} style={{ margin: 0, marginRight: 8 }}>
                    {employees.filter((e) => e.status === 'Available').length}
                  </Title>
                  <Tag color="green">Ready</Tag>
                </div>
              </div>
              <div>
                <Text type="secondary">Working</Text>
                <div style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
                  <Title level={2} style={{ margin: 0, marginRight: 8 }}>
                    {employees.filter((e) => e.status === 'Working').length}
                  </Title>
                  <Tag color="blue">On Shift</Tag>
                </div>
              </div>
              <div>
                <Text type="secondary">On Leave</Text>
                <div style={{ display: 'flex', alignItems: 'center', marginTop: 8 }}>
                  <Title level={2} style={{ margin: 0, marginRight: 8 }}>
                    {employees.filter((e) => e.status === 'On Leave').length}
                  </Title>
                  <Tag color="orange">Absent</Tag>
                </div>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
