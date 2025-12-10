const { contextBridge, ipcRenderer } = require("electron");

// 【关键】打印日志，按 F12 在控制台看有没有这行字
console.log(">>> Preload 脚本正在执行...");

try {
  contextBridge.exposeInMainWorld("electronAPI", {
    getSettings: (key) => ipcRenderer.invoke("get-settings", key),
    setSettings: (key, value) => ipcRenderer.invoke("set-settings", key, value),
    exportExcel: (config) => ipcRenderer.invoke("export-excel", config),
  });
  console.log(">>> electronAPI 挂载成功");
} catch (error) {
  console.error(">>> Preload 挂载失败:", error);
}
