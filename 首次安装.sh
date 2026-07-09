#!/bin/bash

echo "================================"
echo "运输内账管理系统 - 首次安装"
echo "================================"
echo ""

# 检查 Node.js
if ! command -v node &> /dev/null
then
    echo "❌ 未检测到 Node.js，请先安装 Node.js"
    echo "下载地址: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js 版本: $(node --version)"
echo "✅ npm 版本: $(npm --version)"
echo ""

# 安装后端依赖
echo "📦 正在安装后端依赖..."
cd backend
npm install

if [ $? -eq 0 ]; then
    echo "✅ 后端依赖安装成功"
else
    echo "❌ 后端依赖安装失败"
    exit 1
fi

# 安装前端依赖
echo ""
echo "📦 正在安装前端依赖..."
cd ../frontend
npm install

if [ $? -eq 0 ]; then
    echo "✅ 前端依赖安装成功"
else
    echo "❌ 前端依赖安装失败"
    exit 1
fi

echo ""
echo "================================"
echo "🎉 安装完成！"
echo "================================"
echo ""
echo "现在可以运行 ./启动系统.sh 启动系统"
echo ""
