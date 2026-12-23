# 🌙 Moonlight Café · 10.30 HAPPY GISELLE DAY

一个纯前端、单机运行的 3D 生日咖啡馆互动网页，献给 aespa 成员 **Giselle（内永枝利 / Aeri，10 月 30 日生，代表符号：弯月 🌙）**。
变成一只毛绒 Q 版小灰猫，沿着秋夜落叶小路走进双层咖啡馆，在二楼写信、在屋顶赏月。

> 技术栈：Vite + React + TypeScript + Three.js（@react-three/fiber、@react-three/drei）+ Zustand + Tailwind CSS v4 + html2canvas
> 不需要任何后端；所有数据都保存在浏览器本地（localStorage / IndexedDB）。

## 当前进度

| 阶段 | 内容 | 状态 |
| --- | --- | --- |
| 第一阶段 | 项目初始化、GitHub Pages 自动部署、双层咖啡馆 + 户外夜色场景骨架、Q 版小猫、桌面 / 手机双端操控、可折叠换装面板 | ✅ 已完成 |
| 第二阶段 | 纪念小票、4 CUTS 拍贴机与回忆墙、Open When 信件、弯月许愿树挂饰、全场景胶片相机 + IndexedDB / localStorage 持久化 | ⏳ 等待确认 |
| 第三阶段 | 光影氛围打磨、镜头平滑过渡、音效开关、UI 动效、Giselle 细节彩蛋 | ⏳ |

## 操作

| | 桌面端 | 手机端 |
| --- | --- | --- |
| 移动 | `W A S D` / 方向键 | 左下角虚拟摇杆 |
| 视角 | 鼠标拖拽，滚轮缩放 | 右侧单指滑动，双指缩放 |
| 跳跃 | `空格` | 右下角「跳跃」 |
| 互动 | `E` 或点击漂浮的星标 | 靠近时出现的「✦」按钮 |
| 画质 | 右上角「流畅 / 高清」 | 默认流畅模式（DPR ≤ 1.5、低分辨率阴影） |

## 本地开发

```bash
npm ci
npm run dev      # 开发服务器
npm run build    # 生产构建（输出到 dist/）
npm run preview  # 预览构建结果
```

## 📱 在手机上开启 GitHub Pages（只需一次）

1. 用手机浏览器打开本仓库 → 右上角 `···` 切换到 **桌面版网站**（或使用 GitHub App）。
2. 进入 **Settings → Pages**。
3. **Build and deployment → Source** 选择 **GitHub Actions**。
4. 回到 **Actions** 标签页，等待 `Deploy to GitHub Pages` 跑完（约 1 分钟），绿色对勾后即可访问：
   `https://<你的用户名>.github.io/giselle-3d-cafe/`

之后每次推送到 `main` 分支都会自动重新部署。

## 🖼️ 替换贴纸 / 相框图片

所有可替换素材都放在 `public/assets/` 下，**用同名文件覆盖即可，不用改代码**：

```
public/assets/
└── frames/          # 4 CUTS 相框（600×1800 透明 PNG，第二阶段启用）
```

手机上替换：在 GitHub 网页打开对应文件夹 → **Add file → Upload files** → 选择同名 PNG → Commit，Actions 会自动重新部署。

## 目录结构

```
src/
├── App.tsx                 # 画布 + UI 叠层
├── data/                   # 配色常量、换装数据、互动点
├── store/                  # Zustand（持久化）+ 每帧可变运行时状态
├── hooks/                  # 键盘、相机手势
├── three/
│   ├── Experience.tsx      # 灯光 / 雾 / 场景组装 / 互动星标
│   ├── textures.ts         # 程序化 Canvas 贴图（招牌、弯月、毛绒…）
│   ├── player/             # 小猫模型 + 第三人称控制器
│   └── world/              # 天空、户外、咖啡馆各层、碰撞
└── ui/                     # HUD、摇杆、换装面板、开场卡片
```

---

非官方粉丝作品，仅用于生日应援与学习交流。