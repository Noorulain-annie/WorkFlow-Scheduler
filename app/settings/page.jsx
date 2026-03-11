'use client';

import MainLayout from '@/components/layout/MainLayout';
import { Card, Form, Button, Switch, Select, Row, Col, Typography, Divider, Space, Input } from 'antd';
import { useState } from 'react';
import { SaveOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export default function SettingsPage() {
  const [form] = Form.useForm();
  const [saved, setSaved] = useState(false);

  const handleSaveSettings = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <MainLayout>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Settings</Title>
        <Text type="secondary">Manage your application preferences</Text>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card>
            <Form layout="vertical" form={form}>
              <Divider>Notification Preferences</Divider>

              <Form.Item label="Email Notifications">
                <Space direction="vertical" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text>Shift Assignments</Text>
                    <Switch defaultChecked />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text>Leave Approvals</Text>
                    <Switch defaultChecked />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text>Shift Conflicts</Text>
                    <Switch defaultChecked />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text>Overtime Alerts</Text>
                    <Switch />
                  </div>
                </Space>
              </Form.Item>

              <Divider>Display Preferences</Divider>

              <Form.Item label="Theme">
                <Select
                  defaultValue="light"
                  options={[
                    { label: 'Light', value: 'light' },
                    { label: 'Dark', value: 'dark' },
                    { label: 'Auto', value: 'auto' },
                  ]}
                />
              </Form.Item>

              <Form.Item label="Time Format">
                <Select
                  defaultValue="24h"
                  options={[
                    { label: '24-Hour (16:30)', value: '24h' },
                    { label: '12-Hour (4:30 PM)', value: '12h' },
                  ]}
                />
              </Form.Item>

              <Form.Item label="Date Format">
                <Select
                  defaultValue="mmm-dd-yyyy"
                  options={[
                    { label: 'MMM DD, YYYY (Jan 15, 2024)', value: 'mmm-dd-yyyy' },
                    { label: 'DD/MM/YYYY (15/01/2024)', value: 'dd-mm-yyyy' },
                    { label: 'YYYY-MM-DD (2024-01-15)', value: 'yyyy-mm-dd' },
                  ]}
                />
              </Form.Item>

              <Divider>Work Settings</Divider>

              <Form.Item label="Weekly Hour Limit">
                <Input type="number" defaultValue={40} min={20} max={60} />
              </Form.Item>

              <Form.Item label="Minimum Rest Period (hours)">
                <Input type="number" defaultValue={8} min={4} max={12} />
              </Form.Item>

              <Form.Item label="Calendar View">
                <Select
                  defaultValue="month"
                  options={[
                    { label: 'Monthly', value: 'month' },
                    { label: 'Weekly', value: 'week' },
                    { label: 'Daily', value: 'day' },
                  ]}
                />
              </Form.Item>

              <Button
                type="primary"
                icon={<SaveOutlined />}
                onClick={handleSaveSettings}
                size="large"
              >
                Save Settings
              </Button>

              {saved && (
                <Text type="success" style={{ marginLeft: 16 }}>
                  Settings saved successfully!
                </Text>
              )}
            </Form>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="About">
            <Space direction="vertical">
              <div>
                <Text type="secondary">Version</Text>
                <br />
                <Text strong>1.0.0</Text>
              </div>
              <Divider style={{ margin: '12px 0' }} />
              <div>
                <Text type="secondary">Application</Text>
                <br />
                <Text strong>Shift & Workforce Management System</Text>
              </div>
              <Divider style={{ margin: '12px 0' }} />
              <div>
                <Text type="secondary">Developer</Text>
                <br />
                <Text strong>Noorulain saleh </Text>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </MainLayout>
  );
}
