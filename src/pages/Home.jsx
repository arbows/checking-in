import React, { useEffect, useState } from "react";
import { Card, Row, Col, Statistic, Button, Timeline, Alert } from "antd";
import {
  FileExcelOutlined,
  SettingOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";

const Home = ({ onNavigate }) => {
  const [holidayCount, setHolidayCount] = useState(0);
  const [apiReady, setApiReady] = useState(true);

  useEffect(() => {
    // 【防崩检查】
    if (window.electronAPI) {
      window.electronAPI.getSettings("holidays").then((res) => {
        if (res)
          setHolidayCount(
            res.filter((h) => h.year === dayjs().format("YYYY")).length
          );
      });
    } else {
      setApiReady(false);
    }
  }, []);

  if (!apiReady)
    return (
      <Alert
        message="Electron API 加载失败"
        description="请检查 main.js 和 preload.js 配置"
        type="error"
        showIcon
      />
    );

  return (
    <div style={{ height: "100%", overflowY: "auto" }}>
      <Row gutter={[16, 16]}>
        <Col span={8}>
          <Card bordered={false} hoverable>
            <Statistic
              title="当前年份"
              value={dayjs().format("YYYY")}
              prefix={<CalendarOutlined />}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false} hoverable>
            <Statistic
              title="已配置节假日"
              value={holidayCount}
              suffix="天"
              valueStyle={{ color: "#cf1322" }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false} hoverable>
            <Statistic
              title="系统状态"
              value="运行正常"
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: "#3f8600" }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginTop: 20 }}>
        <Col span={14}>
          <Card title="快捷操作" bordered={false} style={{ height: "100%" }}>
            <div style={{ display: "flex", gap: 20 }}>
              <Button
                type="primary"
                size="large"
                icon={<FileExcelOutlined />}
                style={{
                  height: 90,
                  width: 160,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 5,
                }}
                onClick={() => onNavigate("generate")}
              >
                <span>生成考勤表</span>
              </Button>
              <Button
                size="large"
                icon={<SettingOutlined />}
                style={{
                  height: 90,
                  width: 160,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 5,
                }}
                onClick={() => onNavigate("settings")}
              >
                <span>节假日配置</span>
              </Button>
            </div>
            <div style={{ marginTop: 20, color: "#666", fontSize: 13 }}>
              <p>提示：生成考勤表前，请确保本年度节假日已配置完成。</p>
            </div>
          </Card>
        </Col>
        <Col span={10}>
          <Card title="操作指引" bordered={false} style={{ height: "100%" }}>
            <Timeline
              items={[
                { color: "green", children: "配置年度节假日与调休" },
                { color: "blue", children: "输入员工名单和考勤参数" },
                { color: "blue", children: "生成 Excel 文件" },
                {
                  color: "gray",
                  children: "财务人员填写每日变动，公式自动计算",
                },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};
export default Home;
