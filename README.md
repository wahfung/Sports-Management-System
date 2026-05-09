# 横州市峦城中学体育管理系统

## 🛠 技术栈

- Frontend: HTML + Tailwind CSS + Font Awesome + MediaPipe Pose（CDN 加载）
- Backend: Node.js + Express
- Database: MySQL 8.0
- AI 分析: MediaPipe Pose 人体姿态检测 + 规则引擎

## 🚀 本地启动指南 (How to Run Locally)

1. 启动 MySQL 8.0，并创建数据库：`sports_db`
2. 导入初始化脚本：`backend/db/init.sql`
3. 启动后端：
   ```bash
   cd backend
   npm install
   DB_HOST=localhost DB_PORT=3306 DB_USER=root DB_PASSWORD=root123 DB_NAME=sports_db JWT_SECRET=luancheng_sports_jwt_secret_2024 npm start
   ```
4. 使用 Nginx 托管 `frontend/` 目录，并使用 `nginx/default.conf` 将 `/api/` 和 `/uploads/` 反向代理到 `http://localhost:3000`

## 🔗 服务地址 (Services)

- Frontend: http://localhost:8080
- Backend API: http://localhost:3000
- Database: localhost:3306 (user: root / pass: root123)

## 🧪 测试账号

- 管理员: admin / 123456
- 学生: 张伟 / 123456（231班）
- 学生: 李娜 / 123456（231班）
- 学生: 王强 / 123456（232班）

## 📋 功能说明

### 账号系统

- 管理员登录：管理学生数据库，查看所有训练记录
- 学生注册：填写姓名、班级、密码即可注册
- 密码修改：登录后可修改密码

### 体育项目（每个项目独立页面）

- 800/1000米跑
- 立定跳远
- 仰卧起坐
- 引体向上

### AI 分析流程（基于 MediaPipe Pose）

1. 前端加载 MediaPipe Pose 模型，对上传视频逐帧提取人体 33 个骨骼关键点
2. 计算真实关节角度（膝关节、髋关节、肘关节、肩关节）、躯干倾斜度、身体对称性、摆臂幅度等运动学指标
3. 将姿态数据发送至后端，后端规则引擎根据实际检测数据生成针对性分析报告
4. 报告包含：动作不足之处、辅助练习动作、推荐训练项目、针对性指导建议

## 🔍 Verification（验证步骤）

1. 访问 http://localhost:8080，使用 admin/123456 登录管理员后台，查看学生列表
2. 退出登录，点击"学生注册"，注册一个新学生账号
3. 用新账号登录，进入任意体育项目页面
4. 上传一个包含人体动作的视频文件，等待 MediaPipe 姿态检测完成，查看基于真实姿态数据的 AI 分析报告
5. 点击"修改密码"，验证密码修改功能
