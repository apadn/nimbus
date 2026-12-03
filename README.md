# Nimbus

aria2 下载引擎加一层 Web 界面，两个进程跑在同一个容器里。

## 功能

- HTTP / FTP 链接、磁力链接、`.torrent` 文件，支持拖拽添加
- 实时进度、速度、剩余时间，WebSocket 推送
- 暂停、继续、重试、删除，可选择一并删除磁盘文件
- 全局设置：保存目录、并发数、上下行限速、分片、做种比例、磁盘预分配
- 深色 / 浅色主题，移动端自适应

## 启动

```bash
docker compose up -d
```

打开 `http://localhost:8686`。

## 端口

| 端口 | 用途 |
| --- | --- |
| 8686 | Web 界面与 API |
| 6881 | BitTorrent（TCP / UDP） |

## 数据卷

| 容器路径 | 内容 |
| --- | --- |
| `/downloads` | 下载文件 |
| `/config` | aria2 配置、会话、RPC 密钥、日志 |

## 环境变量

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `TZ` | `Asia/Shanghai` | 时区 |
| `PUID` / `PGID` | 空 | 以指定用户身份运行并写入目录 |
| `ARIA2_SECRET` | 随机生成 | aria2 RPC 密钥，未指定时保存在 `/config/aria2.secret` |
| `ARIA2_RPC_LISTEN_ALL` | `false` | 允许局域网直接访问 aria2 RPC |
| `PORT` | `8686` | Web 监听端口 |

## 说明

- aria2 RPC 只监听容器内回环地址，宿主机不暴露 6800，浏览器通过服务端接口操作任务。
- 任务状态写入 `/config/aria2.session`，容器重启后自动续传。
- 对外网开放时请在反向代理层加身份验证。

## 本地开发

需要本机已安装 `aria2c` 与 Node.js 20+。

```bash
npm install
aria2c --enable-rpc --rpc-secret=dev --dir=./downloads &
ARIA2_SECRET=dev DOWNLOAD_DIR=./downloads node server/index.js
```
