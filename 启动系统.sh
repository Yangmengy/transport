#!/bin/bash

echo "================================"
echo "运输内账管理系统"
echo "================================"
echo ""
echo "🚀 正在启动后端服务器..."
echo ""

# 启动后端（在后台运行）
cd backend
npm start &
BACKEND_PID=$!

# 等待后端启动
sleep 3

echo ""
echo "🎨 正在启动前端服务器..."
echo ""

# 启动前端
cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo ""
echo "================================"
echo "✅ 系统启动成功！"
echo "================================"
echo ""
echo "📍 请在浏览器中打开："
echo "   http://localhost:5173"
echo ""
echo "默认账号: admin"
echo "默认密码: 123456"
echo ""
echo "按 Ctrl+C 可以停止系统"
echo ""

# 等待用户按 Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
