const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const Store = require("electron-store");
const ExcelJS = require("exceljs");

const store = new Store();

function createWindow() {
  // 1. 【防崩修复】使用 path.resolve 强制获取绝对路径
  // 使用 path.join 而不是 resolve，在某些系统下更稳定
  // const preloadPath = path.join(__dirname, "preload.js");

  // --- 路径修正逻辑开始 ---

  // 1. 确定 Preload 路径
  // 在打包后，__dirname 位于 app.asar/electron 文件夹内
  const preloadPath = path.join(__dirname, "preload.js");

  // 【关键】请看你的 VSCode 下方的“终端”面板，启动时会打印这一行
  console.log("---------------------------------------------------");
  console.log("预期 Preload 路径:", preloadPath);
  console.log("---------------------------------------------------");

  // 2. 确定前端页面路径
  // 开发环境：加载 localhost
  // 生产环境：加载 app.asar/dist/index.html
  // 注意：__dirname 是 electron 目录，dist 在上一级
  const distPath = path.join(__dirname, "../dist/index.html");

  // --- 路径修正逻辑结束 ---

  const win = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 1000,
    minHeight: 700,
    titleBarStyle: "hidden", // 隐藏原生标题栏
    titleBarOverlay: {
      color: "#001529", // 与侧边栏颜色一致
      symbolColor: "#ffffff",
      height: 32,
    },
    webPreferences: {
      preload: preloadPath,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false, // 2. 【防崩修复】关闭沙盒模式，解决 API 未定义问题
      webSecurity: false, // 开发环境可选关闭
    },
  });

  if (process.env.NODE_ENV !== "development") {
    // 【关键修改】生产环境加载文件，并增加错误捕获
    win.loadFile(distPath).catch((e) => {
      console.error("加载页面失败:", e);
    });
  } else {
    win.loadURL("http://localhost:5173");
  }

  // 如果是生产环境，不要打开 DevTools，否则看起来像 Bug
  // win.webContents.openDevTools();
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

// --- IPC 接口实现 ---

ipcMain.handle("get-settings", (event, key) => store.get(key));
ipcMain.handle("set-settings", (event, key, value) => store.set(key, value));

ipcMain.handle(
  "export-excel",
  async (
    event,
    { year, month, employees, holidays, statusOptions, isFullYear }
  ) => {
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: "导出考勤表",
      defaultPath: `考勤表_${year}年${isFullYear ? "全年" : month + "月"}.xlsx`,
      filters: [{ name: "Excel File", extensions: ["xlsx"] }],
    });

    if (canceled) return { success: false };

    const workbook = new ExcelJS.Workbook();
    const monthsToGenerate = isFullYear
      ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
      : [parseInt(month)];

    for (let m of monthsToGenerate) {
      const worksheet = workbook.addWorksheet(`${m}月`);
      await generateSheetStructure(
        worksheet,
        year,
        m,
        employees,
        holidays,
        statusOptions
      );
    }

    await workbook.xlsx.writeFile(filePath);
    return { success: true, path: filePath };
  }
);

// Excel 生成逻辑
async function generateSheetStructure(
  worksheet,
  year,
  month,
  employees,
  holidays,
  statusOptions
) {
  const daysInMonth = new Date(year, month, 0).getDate();

  // 样式定义
  const headerStyle = {
    font: { bold: true, color: { argb: "FFFFFFFF" } },
    fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FF003EB3" } },
    alignment: { horizontal: "center", vertical: "middle" },
  };
  const borderStyle = {
    top: { style: "thin" },
    left: { style: "thin" },
    bottom: { style: "thin" },
    right: { style: "thin" },
  };
  const holidayFill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFD6E4FF" },
  }; // 浅蓝背景

  // 构建列头
  const columns = [
    { header: "序号", key: "id", width: 6 },
    { header: "姓名", key: "name", width: 12 },
  ];
  for (let d = 1; d <= daysInMonth; d++)
    columns.push({ header: `${d}`, key: `d${d}`, width: 4 });
  statusOptions.forEach((opt) =>
    columns.push({ header: opt, key: `stat_${opt}`, width: 10 })
  );

  worksheet.columns = columns;

  // 插入顶部标题行
  worksheet.insertRow(1, [`${year}年${month}月考勤表`]);
  worksheet.mergeCells(1, 1, 1, columns.length);
  worksheet.getRow(1).style = {
    font: { size: 16, bold: true },
    alignment: { horizontal: "center" },
  };

  // 计算每日类型（工作日/节假日）
  const weekRow = ["", ""];
  const dayTypeMap = {};
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(
      d
    ).padStart(2, "0")}`;
    const dateObj = new Date(year, month - 1, d);
    const dayOfWeek = dateObj.getDay();
    const cnWeek = ["日", "一", "二", "三", "四", "五", "六"][dayOfWeek];
    weekRow.push(cnWeek);

    let isHoliday = false;
    let isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const config = holidays.find((h) => dateStr >= h.start && dateStr <= h.end);

    if (config) {
      if (config.type === "holiday") isHoliday = true;
      else isHoliday = false; // 调休上班
    } else {
      isHoliday = isWeekend;
    }
    dayTypeMap[d] = isHoliday;
  }

  worksheet.insertRow(2, weekRow);
  worksheet.getRow(3).values = columns.map((c) => c.header); // 修正表头内容

  // 样式应用
  worksheet.getRow(1).height = 30;
  worksheet.getRow(2).alignment = { horizontal: "center" };
  worksheet.getRow(3).alignment = { horizontal: "center" };

  // 填充数据行
  employees.forEach((emp, index) => {
    const rowValues = [index + 1, emp.name];
    for (let d = 1; d <= daysInMonth; d++) {
      rowValues.push(dayTypeMap[d] ? "" : statusOptions[0]); // 节假日留空，否则填默认值
    }
    const rowNode = worksheet.addRow(rowValues);

    // 添加统计公式
    const startColLetter = worksheet.getColumn(3).letter;
    const endColLetter = worksheet.getColumn(2 + daysInMonth).letter;
    const rowNum = rowNode.number;
    statusOptions.forEach((opt, idx) => {
      const cell = rowNode.getCell(3 + daysInMonth + idx);
      cell.value = {
        formula: `COUNTIF(${startColLetter}${rowNum}:${endColLetter}${rowNum}, "${opt}")`,
      };
    });
  });

  // 单元格样式与验证
  worksheet.eachRow((row, rowNumber) => {
    row.eachCell((cell, colNumber) => {
      cell.border = borderStyle;
      if (colNumber > 2 && colNumber <= 2 + daysInMonth) {
        if (dayTypeMap[colNumber - 2]) cell.fill = holidayFill;
        if (rowNumber > 3) {
          cell.dataValidation = {
            type: "list",
            allowBlank: true,
            formulae: [`"${statusOptions.join(",")}"`],
          };
        }
      }
    });
  });

  worksheet.views = [{ state: "frozen", xSplit: 2, ySplit: 3 }];
}
