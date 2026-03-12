'use client';

import MainLayout from '@/components/layout/MainLayout';
import { Card, Calendar, Row, Col, Button, Modal, Form, Input, Select, TimePicker, Radio, Space, Alert, Table, Tag, Typography, Empty } from 'antd';
import SharedTable from '@/components/ui/shared-table';
import { useState, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addShift, updateShift, deleteShift } from '@/redux/slices/shiftsSlice';
import { addConflict, removeConflict } from '@/redux/slices/conflictsSlice';
import { addNotification } from '@/redux/slices/notificationsSlice';
import { format } from 'date-fns';
import { detectShiftConflicts } from '@/utils/shiftUtils';
import { PlusOutlined, DeleteOutlined, EditOutlined, WarningOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export default function CalendarPage() {
  const dispatch = useDispatch();
  const shifts = useSelector((state) => state.shifts.shifts);
  const employees = useSelector((state) => state.employees.employees);
  const conflicts = useSelector((state) => state.conflicts.conflicts);
  const role = useSelector((state) => state.auth.role);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [editingShift, setEditingShift] = useState(null);
  const [form] = Form.useForm();

  const today = format(new Date(), 'yyyy-MM-dd');

  const getListData = (value) => {
    const dateStr = format(value.toDate(), 'yyyy-MM-dd');
    const dayShifts = shifts.filter((s) => s.date === dateStr);

    return dayShifts.map((shift) => {
      const isConflict = conflicts.some((c) => c.shiftId === shift.id);
      // Shorten name to first name only to save space
      const firstName = shift.employeeName?.split(' ')[0] || shift.employeeName;
      return {
        type: shift.shiftType === 'day' ? 'success' : shift.shiftType === 'night' ? 'warning' : 'processing',
        content: `${firstName} ${shift.startTime}-${shift.endTime}`,
        shiftId: shift.id,
        shift,
        isConflict,
      };
    });
  };

  const dateCellRender = (value) => {
    const listData = getListData(value);
    const MAX_VISIBLE = 2;
    const visible = listData.slice(0, MAX_VISIBLE);
    const overflow = listData.length - MAX_VISIBLE;

    return (
      <div style={{ overflow: 'hidden', maxHeight: 78 }}>
        {visible.map((item, index) => (
          <div
            key={index}
            onClick={(e) => {
              e.stopPropagation();
              setEditingShift(item.shift);
              form.setFieldsValue({
                employeeId: item.shift.employeeId,
                shiftType: item.shift.shiftType,
                startTime: item.shift.startTime,
                endTime: item.shift.endTime,
                department: item.shift.department,
                notes: item.shift.notes,
              });
              setModalOpen(true);
            }}
            style={{
              cursor: 'pointer',
              marginBottom: 2,
              padding: '1px 4px',
              borderRadius: 3,
              border: `1px solid ${item.isConflict ? '#f5222d' : '#d9d9d9'}`,
              backgroundColor: item.isConflict ? '#fff1f0' : '#f6ffed',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              overflow: 'hidden',
            }}
          >
            <span
              style={{
                fontSize: 10,
                lineHeight: '16px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                flex: 1,
                minWidth: 0,
              }}
            >
              {item.content}
            </span>
            {item.isConflict && <WarningOutlined style={{ color: '#f5222d', fontSize: 9, flexShrink: 0 }} />}
          </div>
        ))}
        {overflow > 0 && (
          <div style={{ fontSize: 10, color: '#8c8c8c', lineHeight: '14px', paddingLeft: 2 }}>
            +{overflow} more
          </div>
        )}
      </div>
    );
  };

  const handleDateSelect = (date) => {
    const dateStr = format(date.toDate(), 'yyyy-MM-dd');
    setSelectedDate(dateStr);
    setEditingShift(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleCreateShift = async (values) => {
    const newShift = {
      id: editingShift?.id || `shift-${Date.now()}`,
      employeeId: values.employeeId,
      employeeName: employees.find((e) => e.id === values.employeeId)?.name || '',
      date: selectedDate || format(new Date(), 'yyyy-MM-dd'),
      startTime: values.startTime,
      endTime: values.endTime,
      shiftType: values.shiftType,
      department: values.department || '',
      notes: values.notes || '',
      status: 'scheduled',
    };

    const detectedConflicts = detectShiftConflicts(
      newShift,
      shifts.filter((s) => s.id !== editingShift?.id)
    );

    if (detectedConflicts.length > 0 && role !== 'manager') {
      Modal.confirm({
        title: 'Shift Conflicts Detected',
        content: detectedConflicts.map((c) => c.message).join('\n'),
        okText: 'Override',
        cancelText: 'Cancel',
        onOk() {
          saveShift(newShift, detectedConflicts);
        },
      });
      return;
    }

    saveShift(newShift, detectedConflicts);
  };

  const saveShift = (shift, detectedConflicts) => {
    if (editingShift) {
      dispatch(updateShift(shift));
      dispatch(addNotification({
        id: `notif-${Date.now()}`,
        type: 'shift_updated',
        title: 'Shift Updated',
        message: `Shift for ${shift.employeeName} has been updated`,
        read: false,
        timestamp: new Date().toISOString(),
        link: '/calendar',
      }));
    } else {
      dispatch(addShift(shift));
      dispatch(addNotification({
        id: `notif-${Date.now()}`,
        type: 'shift_created',
        title: 'Shift Created',
        message: `New shift created for ${shift.employeeName}`,
        read: false,
        timestamp: new Date().toISOString(),
        link: '/calendar',
      }));
    }

    detectedConflicts.forEach((conflict) => {
      dispatch(addConflict(conflict));
    });

    setModalOpen(false);
    form.resetFields();
    setEditingShift(null);
  };

  const handleDeleteShift = (shiftId) => {
    Modal.confirm({
      title: 'Delete Shift',
      content: 'Are you sure you want to delete this shift?',
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk() {
        dispatch(deleteShift(shiftId));
        dispatch(removeConflict(shiftId));
      },
    });
  };

  const conflictsList = conflicts.slice(0, 5);

  return (
    <MainLayout>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Shift Calendar</Title>
        <Text type="secondary">View and manage employee shifts</Text>
      </div>

      {conflicts.length > 0 && (
        <Alert
          message={`${conflicts.length} shift conflict(s) detected`}
          description="Review conflicts and resolve them to ensure smooth scheduling"
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      <style>{`
        .ant-picker-calendar .ant-picker-cell .ant-picker-calendar-date-content,
        .ant-picker-calendar-date-content {
          height: 72px !important;
          max-height: 72px !important;
          overflow: hidden !important;
          line-height: 1 !important;
        }
        .ant-picker-calendar .ant-picker-cell-inner,
        .ant-picker-calendar-date {
          overflow: hidden !important;
          min-height: unset !important;
        }
        .ant-picker-calendar table tr {
          height: 100px !important;
          max-height: 100px !important;
        }
        .ant-picker-calendar table td {
          overflow: hidden !important;
          vertical-align: top !important;
        }
      `}</style>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card>
            <Calendar
              cellRender={dateCellRender}
              onSelect={handleDateSelect}
              fullscreen={false}
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title="Conflicts"
            style={{ marginBottom: 16 }}
          >
            {conflictsList.length > 0 ? (
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {conflictsList.map((conflict) => (
                  <li key={conflict.id} style={{ marginBottom: 12, padding: '8px', backgroundColor: '#fff7e6', borderRadius: 4 }}>
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <Text type="danger" strong>{conflict.type.replace('_', ' ').toUpperCase()}</Text>
                      <Text>{conflict.message}</Text>
                    </Space>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty description="No conflicts" />
            )}
          </Card>

          <Card
            title="Actions"
          >
            <Button
              type="primary"
              block
              icon={<PlusOutlined />}
              onClick={() => {
                setSelectedDate(format(new Date(), 'yyyy-MM-dd'));
                setEditingShift(null);
                form.resetFields();
                setModalOpen(true);
              }}
              style={{ marginBottom: 8 }}
            >
              Create New Shift
            </Button>
          </Card>
        </Col>
      </Row>

      <Modal
        title={editingShift ? 'Edit Shift' : 'Create New Shift'}
        open={modalOpen}
        onOk={form.submit}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
          setEditingShift(null);
        }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateShift}
        >
          <Form.Item
            name="employeeId"
            label="Employee"
            rules={[{ required: true, message: 'Please select an employee' }]}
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
            name="shiftType"
            label="Shift Type"
            rules={[{ required: true }]}
          >
            <Radio.Group>
              <Radio value="day">Day Shift (9AM - 5PM)</Radio>
              <Radio value="night">Night Shift (10PM - 6AM)</Radio>
              <Radio value="rotation">Rotation Shift</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            name="startTime"
            label="Start Time"
            rules={[{ required: true }]}
          >
            <Input type="time" />
          </Form.Item>

          <Form.Item
            name="endTime"
            label="End Time"
            rules={[{ required: true }]}
          >
            <Input type="time" />
          </Form.Item>

          <Form.Item
            name="department"
            label="Department"
          >
            <Select
              placeholder="Select department"
              options={[
                { label: 'Sales', value: 'Sales' },
                { label: 'Operations', value: 'Operations' },
                { label: 'Support', value: 'Support' },
                { label: 'IT', value: 'IT' },
                { label: 'HR', value: 'HR' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="notes"
            label="Notes"
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </MainLayout>
  );
}