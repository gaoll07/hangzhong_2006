# 遵义航天中学 · 2006

以宁波路 176 号老校区为蓝本的三维校园漫游和校园生活游戏。建筑参考历史影像与校友回忆，人物造型和剧情为创作。

## 在线试玩

**[进入航中 2006](https://gaoll07.github.io/hangzhong_2006/)**　电脑默认进入《最后一架纸飞机》，触屏设备进入校园漫游。无需下载，浏览器需支持 WebGL 2。

也可以直接打开 [校园漫游与学霸养成](https://gaoll07.github.io/hangzhong_2006/Zunyi2006.html)。电脑上可从漫游界面点击「纸飞机冒险」，在冒险里按 Esc 返回漫游。

## 下载试玩

选一个版本下载，保存为 `.html` 文件，用支持 WebGL 2 的 Chrome 或 Edge 打开。两个版本都能离线运行，试玩无需安装 Node.js。

- [下载《最后一架纸飞机》](https://github.com/gaoll07/hangzhong_2006/raw/refs/heads/main/PaperFlight.html) · 电脑键鼠进入第三人称冒险。WASD 移动，按住 Shift 奔跑，X 切换常跑。按 T 看向路标，E 拾纸，按住 J 蓄力再松手。Tab 读纸条，Esc 返回原漫游。
- [下载校园漫游与学霸养成](https://github.com/gaoll07/hangzhong_2006/raw/refs/heads/main/Zunyi2006.html) · 支持电脑和手机。电脑上点击画面锁定鼠标，WASD 行走，Shift 奔跑，X 切换常跑，M 选地点，E 互动，G 打开手账，Esc 释放鼠标。

也可以在仓库根目录打开 [PaperFlight.html](PaperFlight.html) 或 [Zunyi2006.html](Zunyi2006.html) 的文件页，点击 **Download raw file** 下载。

[样章试玩路线、验收记录和复测方法](CHAPTER.md)

## 从源码构建

安装 Node.js 和 npm。本项目在 Node.js 24 上通过测试。从仓库根目录运行以下命令。

```sh
cd ningbo
npm ci
npm run build
```

构建会更新仓库根目录的 `PaperFlight.html` 和 `Zunyi2006.html`。修改游戏源码后，请将重新生成的两个文件一起提交，让下载版与源码保持一致。

## 更新在线版

GitHub Pages 从 `gh-pages` 分支根目录发布。合并到 `main` 后，在线版需单独更新。可在仓库根目录运行以下命令，直接从远端分支取文件，不会覆盖本地的 `index.html` 原型。

```sh
(
  set -e
  git fetch origin main gh-pages
  site=$(mktemp -d)
  git worktree add --detach "$site" origin/gh-pages
  git -C "$site" restore --source=origin/main -- PaperFlight.html Zunyi2006.html
  cp "$site/PaperFlight.html" "$site/index.html"
  git -C "$site" add -- index.html PaperFlight.html Zunyi2006.html
  if ! git -C "$site" diff --cached --quiet; then
    git -C "$site" commit -m "更新航中 2006 在线试玩"
    git -C "$site" push origin HEAD:refs/heads/gh-pages
  fi
  git worktree remove "$site"
)
```

## 一起开发

从最新的 `main` 新建分支，在 `ningbo/` 下修改源码。改建筑可从 `school.js` 开始，改人物先看 `actors.js`、`wardrobe.js` 和 `styles.js`，改剧情和互动看 `game.js` 与 `life.js`。

在 `ningbo/` 下运行 `node --test` 和 `npm run build`，试玩改动后提交 Pull Request。若修改校园布局，请附上对应的截图、照片或校友记忆，方便大家核对。

[操作说明、复原依据和源码目录](ningbo/README.md)
