# 运输内账管理系统 - Web本地版

## 📋 项目说明

这是一个**本地部署的运输内账管理系统**，用于管理员录入和统计运单数据。

### 核心功能
- ✅ 运单录入（手动输入或批量导入）
- ✅ 运单列表（查询、筛选、排序）
- ✅ 数据统计（按日期、司机、路线统计）
- ✅ Excel导出（支持自定义导出）
- ✅ **图片上传（支持点击、拖拽、粘贴三种方式）** 🆕
- ✅ 完全免费（本地运行，无需服务器）

---

## 🚀 快速开始

### 环境要求
- Node.js 16+ （推荐 18.x）
- 浏览器（Chrome/Edge/Safari）

### 安装步骤

#### 1. 安装依赖
```bash
# 进入前端目录
cd frontend
npm install

# 进入后端目录
cd ../backend
npm install
```

#### 2. 启动后端
```bash
cd backend
npm start
```
后端运行在：http://localhost:3000

#### 3. 启动前端
```bash
# 新开一个终端
cd frontend
npm run dev
```
前端运行在：http://localhost:5173

#### 4. 打开浏览器
访问：http://localhost:5173

默认账号：
- 用户名：admin
- 密码：123456

---

## 📦 项目结构

```
运输内账管理-Web本地版/
├── frontend/              # 前端（Vue 3）
│   ├── src/
│   │   ├── views/        # 页面
│   │   │   ├── Login.vue           # 登录
│   │   │   ├── Dashboard.vue       # 数据看板
│   │   │   ├── OrderList.vue       # 运单列表
│   │   │   ├── OrderForm.vue       # 运单录入
│   │   │   └── Statistics.vue      # 数据统计
│   │   ├── components/   # 组件
│   │   ├── api/          # API接口
│   │   ├── store/        # 状态管理
│   │   └── router/       # 路由
│   └── package.json
│
├── backend/              # 后端（Node.js + Express）
│   ├── app.js           # 入口文件
│   ├── routes/          # 路由
│   │   ├── auth.js      # 登录认证
│   │   ├── order.js     # 运单管理
│   │   └── stats.js     # 数据统计
│   ├── models/          # 数据模型
│   ├── database/        # 数据库
│   │   └── data.db      # SQLite数据库文件
│   ├── uploads/         # 图片上传目录
│   └── package.json
│
└── README.md
```

---

## 🎨 功能截图

### 1. 数据看板
- 今日运单数量
- 本月运单统计
- 司机排行榜
- 路线分布图

### 2. 运单录入
- 表单录入（单条）
- 批量导入（Excel）
- 图片上传（支持拖拽）
- 自动保存草稿

### 3. 运单列表
- 高级搜索（日期、司机、状态）
- 快速筛选
- 批量操作
- 详情查看
- **图片预览（点击查看大图）** 🆕

### 4. 数据统计
- 按日期统计
- 按司机统计
- 按路线统计
- 图表展示（折线图、柱状图、饼图）
- Excel导出

---

## 📊 数据库

使用 **SQLite**（轻量级本地数据库）

### 表结构

#### orders（运单表）
```sql
CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  orderNo VARCHAR(50) UNIQUE,        -- 运单号
  shipDate DATE,                      -- 发货日期
  driverName VARCHAR(50),             -- 司机姓名
  originCity VARCHAR(50),             -- 发货地
  originAddress VARCHAR(200),         -- 发货详细地址
  destCity VARCHAR(50),               -- 到达地
  destAddress VARCHAR(200),           -- 到达详细地址
  goodsName VARCHAR(100),             -- 货物名称
  goodsWeight DECIMAL(10,2),          -- 货物重量（吨）
  freight DECIMAL(10,2),              -- 运费
  otherFee DECIMAL(10,2),             -- 其他费用
  totalAmount DECIMAL(10,2),          -- 总金额
  images TEXT,                        -- 图片列表（JSON）
  remark TEXT,                        -- 备注
  createTime DATETIME,                -- 创建时间
  updateTime DATETIME                 -- 更新时间
);
```

---

## 📸 图片上传功能

### 三种上传方式

#### 1️⃣ 点击上传（传统）
点击 ➕ 按钮选择图片文件

#### 2️⃣ 拖拽上传（方便）
直接拖拽图片到上传区域

#### 3️⃣ 粘贴上传（最快）🔥
**从微信复制图片后，在上传区域按 Ctrl+V 即可上传！**

### 使用场景
- 司机发送回单照片到微信 → 复制图片 → 粘贴上传 ✅
- 批量上传多张回单 → 拖拽选中的图片 → 自动上传 ✅
- 手机拍照后 → 微信发送到电脑 → 粘贴上传 ✅

**详细说明：** 查看 [图片上传使用说明.md](./图片上传使用说明.md)

---

## 💡 使用说明

### 录入运单

#### 方法1：手动录入
1. 点击"新增运单"
2. 填写表单
3. 上传图片（可选）
4. 点击"保存"

#### 方法2：Excel批量导入
1. 下载Excel模板
2. 填写运单数据
3. 点击"批量导入"
4. 选择Excel文件
5. 确认导入

### 查询运单
1. 在搜索框输入关键词
2. 选择日期范围
3. 选择司机筛选
4. 点击"搜索"

### 导出数据
1. 点击"导出"按钮
2. 选择导出范围（全部/筛选结果）
3. 选择导出字段
4. 下载Excel文件

---

## 🔧 配置说明

### 后端配置（backend/config.js）
```javascript
module.exports = {
  port: 3000,                    // 后端端口
  dbPath: './database/data.db',  // 数据库路径
  uploadDir: './uploads',        // 图片上传目录
  jwtSecret: 'your-secret-key',  // JWT密钥
  jwtExpires: '7d'               // Token有效期
}
```

### 前端配置（frontend/.env）
```
VITE_API_BASE_URL=http://localhost:3000
```

---

## 📈 Excel导出格式

### 标准格式
| 运单号 | 日期 | 司机 | 发货地 | 到达地 | 货物 | 重量 | 运费 | 其他费用 | 总金额 | 备注 |
|--------|------|------|--------|--------|------|------|------|----------|--------|------|

### 统计报表格式
| 日期 | 运单数 | 总重量 | 总运费 | 平均运费 |
|------|--------|--------|--------|----------|

---

## 🔒 数据安全

### 本地存储
- 所有数据存储在本地SQLite数据库
- 图片存储在本地uploads目录
- 不会上传到任何云服务器

### 数据备份
```bash
# 备份数据库
cp backend/database/data.db backup/data_2024-01-01.db

# 备份图片
cp -r backend/uploads backup/uploads_2024-01-01
```

### 数据恢复
```bash
# 恢复数据库
cp backup/data_2024-01-01.db backend/database/data.db

# 恢复图片
cp -r backup/uploads_2024-01-01 backend/uploads
```

---

## 🆘 常见问题

### Q1: 端口被占用怎么办？
A: 修改 `backend/config.js` 中的 `port` 配置

### Q2: 如何重置管理员密码？
A: 删除 `backend/database/data.db`，重启后端自动重建

### Q3: 图片上传失败？
A: 检查 `backend/uploads` 目录是否存在且有写入权限

### Q4: 如何在其他电脑使用？
A: 
1. 复制整个项目文件夹到新电脑
2. 重新安装依赖（npm install）
3. 启动服务

### Q5: 数据会丢失吗？
A: 不会！数据保存在本地SQLite文件中，建议定期备份

---

## 🎯 技术栈

### 前端
- Vue 3 - 渐进式JavaScript框架
- Element Plus - UI组件库
- ECharts - 数据可视化
- Axios - HTTP客户端
- Vue Router - 路由管理
- Pinia - 状态管理

### 后端
- Node.js - JavaScript运行时
- Express - Web框架
- SQLite3 - 轻量级数据库
- Multer - 文件上传
- xlsx - Excel处理

---

## 📝 开发计划

- [x] 基础框架搭建
- [x] 用户登录
- [x] 运单录入
- [x] 运单列表
- [x] 数据统计
- [ ] Excel批量导入
- [ ] 数据备份还原
- [ ] 打印功能

---

## 📞 技术支持

如有问题，请联系开发者。
