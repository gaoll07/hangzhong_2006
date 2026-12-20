# 遵义航天中学 · 2006

以宁波路 176 号老校区为蓝本的三维校园漫游和校园生活游戏。建筑参考历史影像与校友回忆，人物造型和剧情为创作。

## 本地试玩

安装 Node.js 和 npm。本项目在 Node.js 24 上通过测试。从仓库根目录运行以下命令。

```sh
cd ningbo
npm ci
npm run build
```

用支持 WebGL 2 的浏览器打开仓库根目录生成的 `Zunyi2006.html`，也可以直接把这个文件发给同学离线试玩。

点击画面锁定鼠标，按 WASD 行走、M 选地点、E 互动、G 打开手账，按 Esc 释放鼠标。

## 一起开发

从最新的 `main` 新建分支，在 `ningbo/` 下修改源码。改建筑可从 `school.js` 开始，改人物看 `actors.js`，改剧情和互动看 `game.js` 与 `life.js`。

在 `ningbo/` 下运行 `node --test` 和 `npm run build`，试玩改动后提交 Pull Request。若修改校园布局，请附上对应的截图、照片或校友记忆，方便大家核对。

[操作说明、复原依据和源码目录](ningbo/README.md)
