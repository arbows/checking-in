import React, { useState } from "react";
import { ConfigProvider, Layout, Menu, Typography, Space, Avatar } from "antd";
import {
  HomeOutlined,
  SettingOutlined,
  FileExcelOutlined,
  UserOutlined,
} from "@ant-design/icons";
import Home from "./pages/Home";
import Settings from "./pages/Settings";
import Generate from "./pages/Generate";

const { Header, Content, Sider } = Layout;
const { Text } = Typography;

// 高级质感主题配置
const customTheme = {
  token: {
    colorPrimary: "#003eb3",
    colorError: "#cf1322",
    borderRadius: 6,
  },
  components: {
    Layout: { siderBg: "#001529", bodyBg: "#f0f2f5" },
    Menu: { darkItemBg: "#001529" },
  },
};

function App() {
  const [currentKey, setCurrentKey] = useState("home");

  const menuItems = [
    { key: "home", icon: <HomeOutlined />, label: "工作台" },
    { key: "generate", icon: <FileExcelOutlined />, label: "考勤生成" },
    { key: "settings", icon: <SettingOutlined />, label: "节假日配置" },
  ];

  const renderContent = () => {
    switch (currentKey) {
      case "settings":
        return <Settings />;
      case "generate":
        return <Generate />;
      default:
        return <Home onNavigate={setCurrentKey} />;
    }
  };

  return (
    <ConfigProvider theme={customTheme}>
      <Layout style={{ height: "100vh" }}>
        <Sider width={220} theme="dark" className="no-drag">
          <div
            style={{
              height: 64,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: 18,
              fontWeight: "bold",
            }}
          >
            <FileExcelOutlined style={{ marginRight: 10 }} /> 智能考勤
          </div>
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[currentKey]}
            onClick={(e) => setCurrentKey(e.key)}
            items={menuItems}
          />
        </Sider>

        <Layout>
          {/* 顶部可拖拽栏 */}
          <Header
            style={{
              padding: "0 24px",
              background: "#fff",
              borderBottom: "1px solid #ddd",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              height: 64,
            }}
            className="drag-region"
          >
            <Text strong style={{ fontSize: 18, color: "#003eb3" }}>
              {menuItems.find((i) => i.key === currentKey)?.label}
            </Text>
            <div className="no-drag">
              <Space>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Version 1.0.0
                </Text>
                <Avatar
                  style={{ backgroundColor: "#003eb3" }}
                  icon={<UserOutlined />}
                />
              </Space>
            </div>
          </Header>

          {/* 内容区 */}
          <Content
            style={{
              margin: "16px",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {renderContent()}
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}
export default App;
