import React, { useState, useEffect, useMemo } from "react";
import {
  Button,
  Card,
  Form,
  DatePicker,
  Radio,
  Input,
  Row,
  Col,
  List,
  Tag,
  message,
  Alert,
  Space,
} from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";

const Generate = () => {
  const [form] = Form.useForm();
  const [holidays, setHolidays] = useState([]);
  const [isFullYear, setIsFullYear] = useState(false);
  const [previewYear, setPreviewYear] = useState(dayjs().format("YYYY"));

  // 【防崩】
  useEffect(() => {
    if (window.electronAPI)
      window.electronAPI
        .getSettings("holidays")
        .then((res) => res && setHolidays(res));
  }, []);

  const currentYearHolidays = useMemo(() => {
    return holidays
      .filter((h) => h.year === previewYear)
      .sort((a, b) => a.start.localeCompare(b.start));
  }, [holidays, previewYear]);

  const handleExport = async (values) => {
    const employees = values.employees
      .split("\n")
      .filter((t) => t.trim())
      .map((n) => ({ name: n.trim() }));
    if (employees.length === 0) return message.warning("请填写员工");
    const statusOptions = values.statusStr.split(/,|，/).map((s) => s.trim());
    let year, month;
    if (isFullYear) {
      year = values.date.format("YYYY");
      month = 1;
    } else {
      year = values.date.format("YYYY");
      month = values.date.format("M");
    }

    const hide = message.loading("生成中...", 0);
    try {
      const res = await window.electronAPI.exportExcel({
        year,
        month,
        employees,
        holidays,
        statusOptions,
        isFullYear,
      });
      hide();
      if (res.success) message.success(`导出成功: ${res.path}`);
    } catch (e) {
      hide();
      message.error("导出失败，请检查文件是否被占用");
    }
  };

  return (
    <div style={{ height: "100%", display: "flex", gap: 16 }}>
      <Card
        title="参数设置"
        bordered={false}
        style={{ flex: 3, display: "flex", flexDirection: "column" }}
        bodyStyle={{ flex: 1, overflowY: "auto" }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleExport}
          initialValues={{ statusStr: "正常,请假,调休,事假", date: dayjs() }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="生成模式">
                <Radio.Group
                  value={isFullYear}
                  onChange={(e) => setIsFullYear(e.target.value)}
                  buttonStyle="solid"
                >
                  <Radio.Button value={false}>单月</Radio.Button>
                  <Radio.Button value={true}>全年</Radio.Button>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="date"
                label={isFullYear ? "年份" : "月份"}
                rules={[{ required: true }]}
              >
                {isFullYear ? (
                  <DatePicker
                    picker="year"
                    style={{ width: "100%" }}
                    onChange={(d) => d && setPreviewYear(d.format("YYYY"))}
                  />
                ) : (
                  <DatePicker
                    picker="month"
                    style={{ width: "100%" }}
                    onChange={(d) => d && setPreviewYear(d.format("YYYY"))}
                  />
                )}
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="statusStr" label="考勤状态 (逗号分隔)">
            <Input />
          </Form.Item>
          <Form.Item
            name="employees"
            label="员工名单 (一行一个)"
            rules={[{ required: true }]}
          >
            <Input.TextArea rows={10} />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              icon={<DownloadOutlined />}
              size="large"
              block
            >
              导出 Excel
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card
        title={`${previewYear} 节假日预览`}
        bordered={false}
        style={{ flex: 2, display: "flex", flexDirection: "column" }}
        bodyStyle={{ flex: 1, overflowY: "auto" }}
      >
        {currentYearHolidays.length === 0 && (
          <Alert
            message="暂无配置"
            type="warning"
            showIcon
            style={{ marginBottom: 10 }}
          />
        )}
        <List
          size="small"
          dataSource={currentYearHolidays}
          renderItem={(item) => (
            <List.Item>
              <Space>
                <Tag color={item.type === "holiday" ? "red" : "green"}>
                  {item.type === "holiday" ? "休" : "班"}
                </Tag>
                <span>{item.name}</span>
                <span style={{ color: "#999", fontSize: 12 }}>
                  {item.start} ~ {item.end}
                </span>
              </Space>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};
export default Generate;
