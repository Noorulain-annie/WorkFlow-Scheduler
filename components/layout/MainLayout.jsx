'use client';

import { useState, useEffect } from 'react';
import { Layout, Menu, Avatar, Badge, Dropdown, Button, Popover, List, Typography, Space, Tag, Switch } from 'antd';
import {
  HomeOutlined,
  CalendarOutlined,
  TeamOutlined,
  FileTextOutlined,
  BarChartOutlined,
  SettingOutlined,
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useRouter, usePathname } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { setRole } from '@/redux/slices/authSlice';
import { markAsRead, markAllAsRead } from '@/redux/slices/notificationsSlice';
import { setEmployees } from '@/redux/slices/employeesSlice';
import { setShifts } from '@/redux/slices/shiftsSlice';
import { setLeaves } from '@/redux/slices/leavesSlice';
import { setNotifications } from '@/redux/slices/notificationsSlice';
import { mockEmployees, mockShifts, mockLeaves, mockNotifications } from '@/data/mockData';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

export default function MainLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();

  const currentUser = useSelector((state) => state.auth.currentUser);
  const role = useSelector((state) => state.auth.role);
  const notifications = useSelector((state) => state.notifications.notifications);
  const unreadCount = useSelector((state) => state.notifications.unreadCount);

  useEffect(() => {
    dispatch(setEmployees(mockEmployees));
    dispatch(setShifts(mockShifts));
    dispatch(setLeaves(mockLeaves));
    dispatch(setNotifications(mockNotifications));
  }, [dispatch]);

  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: 'Dashboard',
    },
    {
      key: '/calendar',
      icon: <CalendarOutlined />,
      label: 'Calendar',
    },
    {
      key: '/employees',
      icon: <TeamOutlined />,
      label: 'Employees',
    },
    {
      key: '/leaves',
      icon: <FileTextOutlined />,
      label: 'Leave Requests',
    },
    {
      key: '/overtime',
      icon: <BarChartOutlined />,
      label: 'Overtime Reports',
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: 'Settings',
    },
  ];

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'My Profile',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      danger: true,
    },
  ];

  const handleMenuClick = ({ key }) => {
    router.push(key);
  };

  const handleUserMenuClick = ({ key }) => {
    if (key === 'logout') {
      console.log('Logout clicked');
    } else if (key === 'profile') {
      router.push('/profile');
    } else if (key === 'settings') {
      router.push('/settings');
    }
  };

  const handleNotificationClick = (notification) => {
    dispatch(markAsRead(notification.id));
    if (notification.link) {
      router.push(notification.link);
    }
  };

  const notificationContent = (
    <div style={{ width: 350, maxHeight: 400, overflow: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, padding: '0 8px' }}>
        <Text strong>Notifications</Text>
        {unreadCount > 0 && (
          <Button type="link" size="small" onClick={() => dispatch(markAllAsRead())}>
            Mark all as read
          </Button>
        )}
      </div>
      <List
        dataSource={notifications}
        renderItem={(item) => (
          <List.Item
            style={{
              padding: '12px',
              cursor: 'pointer',
              backgroundColor: item.read ? 'transparent' : '#f0f5ff',
            }}
            onClick={() => handleNotificationClick(item)}
          >
            <List.Item.Meta
              title={
                <Space>
                  <Text strong={!item.read}>{item.title}</Text>
                  {!item.read && <Badge status="processing" />}
                </Space>
              }
              description={
                <div>
                  <Text type="secondary">{item.message}</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </Text>
                </div>
              }
            />
          </List.Item>
        )}
        locale={{ emptyText: 'No notifications' }}
      />
    </div>
  );

  const handleRoleSwitch = (checked) => {
    dispatch(setRole(checked ? 'manager' : 'employee'));
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        breakpoint="lg"
        onBreakpoint={(broken) => {
          if (broken) setCollapsed(true);
        }}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          background: '#fff',
          borderRight: '1px solid #f0f0f0',
        }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary-color, #526bb1)',
            fontSize: collapsed ? 18 : 20,
            fontWeight: 'bold',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          {collapsed ? 'WF' : 'WorkFlow-Scheduler'}
        </div>
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={[pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ marginTop: 16 }}
          className="custom-sidebar-menu"
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: 'all 0.2s' }}>
        <Header
          style={{
            padding: '0 24px',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 4px rgba(0,21,41,.08)',
            position: 'sticky',
            top: 0,
            zIndex: 1,
            height: 64,
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          />

          <Space size="large" style={{ alignItems: 'center' }}>
            <Space style={{ alignItems: 'center' }}>
              <Text style={{ display: 'flex', alignItems: 'center' }}>View as:</Text>
              <Tag color={role === 'manager' ? 'blue' : 'green'} style={{ margin: 0, display: 'flex', alignItems: 'center' }}>
                {role === 'manager' ? 'Manager' : 'Employee'}
              </Tag>
              <Switch
                checkedChildren="Manager"
                unCheckedChildren="Employee"
                checked={role === 'manager'}
                onChange={handleRoleSwitch}
              />
            </Space>

            <Popover
              content={notificationContent}
              title={null}
              trigger="click"
              placement="bottomRight"
            >
              <Badge count={unreadCount} offset={[-5, 5]}>
                <Button
                  type="text"
                  icon={<BellOutlined style={{ fontSize: 18 }} />}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 32, width: 32 }}
                />
              </Badge>
            </Popover>

            <Dropdown
              menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
              placement="bottomRight"
              trigger={['click']}
            >
              <Space style={{ cursor: 'pointer', alignItems: 'center' }}>
                <Avatar src={currentUser?.avatar} icon={<UserOutlined />} />
                <div style={{ display: collapsed ? 'none' : 'block', lineHeight: 1.2 }}>
                  <Text strong>{currentUser?.name}</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {currentUser?.role}
                  </Text>
                </div>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content
          style={{
            margin: '24px',
            padding: 24,
            minHeight: 'calc(100vh - 112px)',
            background: '#f0f2f5',
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
