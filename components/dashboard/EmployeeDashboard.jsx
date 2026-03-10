'use client';

import { Row, Col, Card, Statistic, Button, Timeline, Space, Typography, Progress, Tag, Calendar, Badge } from 'antd';
import {
  ClockCircleOutlined,
  FileTextOutlined,
  CalendarOutlined,
  ClockCircleFilled,
} from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { format, isToday, isFuture } from 'date-fns';

const { Title, Text } = Typography;

export default function EmployeeDashboard() {
  const router = useRouter();
  const currentUser = useSelector((state) => state.auth.currentUser);
  const shifts = useSelector((state) => state.shifts.shifts);
  const leaves = useSelector((state) => state.leaves.leaves);

  const myShifts = shifts.filter((s) => s.employeeId === currentUser?.id);
  const myLeaves = leaves.filter((l) => l.employeeId === currentUser?.id);

  const upcomingShifts = myShifts
    .filter((s) => isFuture(new Date(s.date)) || isToday(new Date(s.date)))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  const totalHours = myShifts.reduce((total, shift) => {
    const [startHour] = shift.startTime.split(':').map(Number);
    const [endHour] = shift.endTime.split(':').map(Number);
    return total + (endHour - startHour);
  }, 0);

  const overtimeHours = Math.max(0, totalHours - 160);

  const leaveBalance = {
    sick: { used: 3, total: 10 },
    vacation: { used: 5, total: 15 },
    personal: { used: 1, total: 5 },
  };

  const getListData = (value) => {
    const dateStr = format(value.toDate(), 'yyyy-MM-dd');
    const dayShifts = myShifts.filter((s) => s.date === dateStr);
    return dayShifts.map((shift) => ({
      type: shift.shiftType === 'day' ? 'success' : shift.shiftType === 'night' ? 'warning' : 'processing',
      content: `${shift.startTime} - ${shift.endTime}`,
    }));
  };

  const dateCellRender = (value) => {
    const listData = getListData(value);
    return (
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {listData.map((item, index) => (
          <li key={index}>
            <Badge status={item.type} text={item.content} />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Welcome back, {currentUser?.name}!</Title>
        <Text type="secondary">Here's your schedule and leave information</Text>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Upcoming Shifts"
              value={upcomingShifts.length}
              prefix={<CalendarOutlined />}
              valueStyle={{ color: 'var(--primary-color, #526bb1)' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Hours (Month)"
              value={totalHours}
              prefix={<ClockCircleOutlined />}
              suffix="hrs"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Overtime Hours"
              value={overtimeHours}
              prefix={<ClockCircleFilled />}
              suffix="hrs"
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Pending Requests"
              value={myLeaves.filter((l) => l.status === 'pending').length}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={16}>
          <Card title="My Schedule">
            <Calendar
              cellRender={dateCellRender}
              fullscreen={false}
              onSelect={(date) => {
                router.push(`/calendar?date=${format(date.toDate(), 'yyyy-MM-dd')}`);
              }}
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title="Upcoming Shifts"
            extra={
              <Button type="link" onClick={() => router.push('/calendar')}>
                View All
              </Button>
            }
            style={{ marginBottom: 16 }}
          >
            <Timeline
              items={upcomingShifts.map((shift) => {
                const shiftDate = new Date(shift.date);
                const colors = { day: 'blue', night: 'purple', rotation: 'orange' };
                return {
                  color: colors[shift.shiftType],
                  children: (
                    <div>
                      <Text strong>{format(shiftDate, 'MMM dd, yyyy')}</Text>
                      <br />
                      <Text>
                        {shift.startTime} - {shift.endTime}
                      </Text>
                      <br />
                      <Tag color={colors[shift.shiftType]} style={{ marginTop: 4 }}>
                        {shift.shiftType.toUpperCase()}
                      </Tag>
                    </div>
                  ),
                };
              })}
            />
          </Card>

          <Card
            title="Quick Actions"
            style={{ marginBottom: 16 }}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Button
                type="primary"
                block
                icon={<FileTextOutlined />}
                onClick={() => router.push('/leaves')}
              >
                Request Leave
              </Button>
              <Button
                block
                icon={<CalendarOutlined />}
                onClick={() => router.push('/calendar')}
              >
                View My Schedule
              </Button>
            </Space>
          </Card>

          <Card title="Leave Balance">
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text>Sick Leave</Text>
                  <Text>
                    {leaveBalance.sick.used} / {leaveBalance.sick.total} days
                  </Text>
                </div>
                <Progress
                  percent={(leaveBalance.sick.used / leaveBalance.sick.total) * 100}
                  strokeColor="#ff4d4f"
                  format={() => `${leaveBalance.sick.total - leaveBalance.sick.used} left`}
                />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text>Vacation Leave</Text>
                  <Text>
                    {leaveBalance.vacation.used} / {leaveBalance.vacation.total} days
                  </Text>
                </div>
                <Progress
                  percent={(leaveBalance.vacation.used / leaveBalance.vacation.total) * 100}
                  strokeColor="#52c41a"
                  format={() => `${leaveBalance.vacation.total - leaveBalance.vacation.used} left`}
                />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Text>Personal Leave</Text>
                  <Text>
                    {leaveBalance.personal.used} / {leaveBalance.personal.total} days
                  </Text>
                </div>
                <Progress
                  percent={(leaveBalance.personal.used / leaveBalance.personal.total) * 100}
                  strokeColor="var(--primary-color, #526bb1)"
                  format={() => `${leaveBalance.personal.total - leaveBalance.personal.used} left`}
                />
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
