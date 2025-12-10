import React, { useState, useEffect } from "react";
import {
  Button,
  Table,
  Tag,
  Modal,
  Form,
  Input,
  DatePicker,
  Radio,
  Space,
  message,
  Popconfirm,
  Card,
} from "antd";
import {
  PlusOutlined,
  DeleteOutlined,
  UploadOutlined,
} from "@ant-design/icons";

const Settings = () => {
  const [holidays, setHolidays] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importJson, setImportJson] = useState("");
  const [form] = Form.useForm();

  // 【防崩】加载
  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI
        .getSettings("holidays")
        .then((res) => res && setHolidays(res));
    }
  }, []);

  // 【防崩】保存
  useEffect(() => {
    if (window.electronAPI && holidays.length >= 0) {
      window.electronAPI.setSettings("holidays", holidays);
    }
  }, [holidays]);

  const handleAdd = (values) => {
    const [start, end] = values.range;
    setHolidays([
      ...holidays,
      {
        key: Date.now(),
        name: values.name,
        type: values.type,
        start: start.format("YYYY-MM-DD"),
        end: end.format("YYYY-MM-DD"),
        year: start.format("YYYY"),
      },
    ]);
    setIsModalOpen(false);
    form.resetFields();
    message.success("已保存");
  };

  const handleImport = () => {
    try {
      const data = JSON.parse(importJson);
      if (Array.isArray(data)) {
        setHolidays([
          ...holidays,
          ...data.map((d) => ({ ...d, key: Date.now() + Math.random() })),
        ]);
        setIsImportOpen(false);
        message.success("导入成功");
      }
    } catch (e) {
      message.error("JSON格式错误");
    }
  };

  const columns = [
    {
      title: "年份",
      dataIndex: "year",
      sorter: (a, b) => a.year - b.year,
      width: 80,
    },
    { title: "节日名称", dataIndex: "name", width: 120 },
    {
      title: "类型",
      dataIndex: "type",
      width: 100,
      render: (t) => (
        <Tag color={t === "holiday" ? "error" : "success"}>
          {t === "holiday" ? "休" : "班"}
        </Tag>
      ),
    },
    { title: "日期范围", render: (_, r) => `${r.start} ~ ${r.end}` },
    {
      title: "操作",
      width: 80,
      render: (_, r) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => setHolidays(holidays.filter((h) => h.key !== r.key))}
        />
      ),
    },
  ];

  return (
    <Card
      bordered={false}
      style={{ height: "100%", display: "flex", flexDirection: "column" }}
      bodyStyle={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        padding: 12,
      }}
    >
      <div
        style={{
          marginBottom: 16,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <Space>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setIsModalOpen(true)}
          >
            新增配置
          </Button>
          <Popconfirm title="确定重置？" onConfirm={() => setHolidays([])}>
            <Button danger>清空</Button>
          </Popconfirm>
        </Space>
        <Button icon={<UploadOutlined />} onClick={() => setIsImportOpen(true)}>
          批量导入 JSON
        </Button>
      </div>
      <Table
        dataSource={holidays}
        columns={columns}
        pagination={{ pageSize: 8 }}
        scroll={{ y: "calc(100vh - 240px)" }}
        rowKey="key"
        size="middle"
      />

      <Modal
        title="新增配置"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} onFinish={handleAdd} layout="vertical">
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label="类型" initialValue="holiday">
            <Radio.Group>
              <Radio value="holiday">节假日(休)</Radio>
              <Radio value="workday">调休(班)</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item name="range" label="时间" rules={[{ required: true }]}>
            <DatePicker.RangePicker />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title="导入 JSON"
        open={isImportOpen}
        onCancel={() => setIsImportOpen(false)}
        onOk={handleImport}
      >
        <Input.TextArea
          rows={6}
          value={importJson}
          onChange={(e) => setImportJson(e.target.value)}
          placeholder='[{"name":"元旦","type":"holiday","start":"2024-01-01","end":"2024-01-01","year":"2024"}]'
        />
      </Modal>
    </Card>
  );
};
export default Settings;
