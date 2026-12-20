# 遵义航天中学 · 2006

以宁波路 176 号老校区为蓝本的横版闯关、三维校园漫游和校园生活游戏。建筑参考历史影像与校友回忆，人物造型和剧情为创作。

## [航中快跑！2006 · 放学铃大作战](https://gaoll07.github.io/hangzhong_2006/)

穿上蓝白校服，从宁波路 176 号跑到主席台，打败拖堂闹钟。六关都有存档旗和三枚星章。跳上课桌，踩球拍弹起，借开水房的白汽翻过缺口，在跑道上迎战篮球。每十个音符恢复一颗心，集齐十八枚星章解锁金色校服。

- **手机**　横屏视野更宽。左手按方向，右手点跳跃和冲刺。长按跳得更高，空中还可再跳一次。暂停菜单可以开启自动跑，最终战会切回手动。
- **电脑**　A / D 或方向键移动，空格或 W 跳跃，X 或 Shift 冲刺，Esc 或 P 暂停。冲刺能穿过敌人，也可从上方踩怪借力。
- **重玩**　选关页会记录最快时间和收集到的星章，支持下载战绩卡。记录存在当前浏览器，存档旗只在本次闯关有效。
- [下载单文件离线版](https://github.com/gaoll07/hangzhong_2006/raw/refs/heads/master/HangzhongRun.html) · [源码与触控测试](ningbo/run/README.md)

## 3D 校园在线试玩

**[进入《最后一架纸飞机》](https://gaoll07.github.io/hangzhong_2006/PaperFlight.html)**　手机和电脑均可游玩。无需下载，浏览器需支持 WebGL 2。

也可以直接打开 [校园漫游与学霸养成](https://gaoll07.github.io/hangzhong_2006/Zunyi2006.html)。从漫游界面点「纸飞机冒险」即可切换。冒险里点「暂停」或按 Esc，选择「返回原漫游」。

### 纸飞机冒险的手机操作

- 左下摇杆轻推走路，推满奔跑，另一只手在空白处滑动转向。点「转向」能直接看向下一个路标。
- 靠近纸飞机，点金色提示拾取。到内院黄色纸翼处点「看向挥手的同学」，按住「投掷」约半秒，松手飞出。需要再试就点「召回」。
- 上三楼拿到草图后，回石板路东头架相机。点「快门」后向上推摇杆走进画面，或直接点「自动站位」。横屏和竖屏都能拍。
- 「纸条」里有当前目标与操作说明。手机发热或卡顿时可在「暂停」里勾选「低画质」。

## 3D 校园下载试玩

选一个版本下载，保存为 `.html` 文件，用支持 WebGL 2 的 Chrome 或 Edge 打开。两个版本都能离线运行，试玩无需安装 Node.js。

- [下载《最后一架纸飞机》](https://github.com/gaoll07/hangzhong_2006/raw/refs/heads/master/PaperFlight.html) · 手机按上面的触控说明玩。电脑用键鼠，WASD 移动，按住 Shift 奔跑，X 切换常跑。按 T 看向路标，E 拾纸，按住 J 蓄力再松手。Tab 读纸条，Esc 返回原漫游。
- [下载校园漫游与学霸养成](https://github.com/gaoll07/hangzhong_2006/raw/refs/heads/master/Zunyi2006.html) · 支持电脑和手机。电脑上点击画面锁定鼠标，WASD 行走，Shift 奔跑，X 切换常跑，M 选地点，E 互动，G 打开手账，Esc 释放鼠标。

也可以在仓库根目录打开 [PaperFlight.html](PaperFlight.html) 或 [Zunyi2006.html](Zunyi2006.html) 的文件页，点击 **Download raw file** 下载。

[样章试玩路线、验收记录和复测方法](CHAPTER.md)

## 从源码构建

安装 Node.js 和 npm。本项目在 Node.js 24 上通过测试。从仓库根目录运行以下命令。

```sh
cd ningbo
npm ci
npm run build
```

构建会更新仓库根目录的 `index.html`、`HangzhongRun.html`、`PaperFlight.html` 和 `Zunyi2006.html`。只构建横版游戏可在 `ningbo/` 下运行 `node run/build.mjs`。提交源码时请一并提交对应的单文件。

## 更新在线版

`master` 根目录的 `index.html` 是《航中快跑！》首页，与 `HangzhongRun.html` 由同一次构建生成。两个 3D 入口分别为 `PaperFlight.html` 和 `Zunyi2006.html`。

若 Pages 已设置为从 `master` 的 `/ (root)` 发布，推送到 `master` 后即可查看部署记录。若发布源仍为 `gh-pages`，在仓库根目录运行以下命令同步四个入口。

```sh
(
  set -e
  git fetch origin master gh-pages
  site=$(mktemp -d)
  git worktree add --detach "$site" origin/gh-pages
  git -C "$site" restore --source=origin/master -- index.html HangzhongRun.html PaperFlight.html Zunyi2006.html
  git -C "$site" add -- index.html HangzhongRun.html PaperFlight.html Zunyi2006.html
  if ! git -C "$site" diff --cached --quiet; then
    git -C "$site" commit -m "更新航中 2006 在线试玩"
    git -C "$site" push origin HEAD:refs/heads/gh-pages
  fi
  git worktree remove "$site"
)
```

## 一起开发

从最新的 `master` 新建分支，在 `ningbo/` 下修改源码。改建筑可从 `school.js` 开始，改人物先看 `actors.js`、`wardrobe.js` 和 `styles.js`，改剧情和互动看 `game.js` 与 `life.js`。

在 `ningbo/` 下运行 `node --test` 和 `npm run build`，试玩改动后提交 Pull Request。若修改校园布局，请附上对应的截图、照片或校友记忆，方便大家核对。

[操作说明、复原依据和源码目录](ningbo/README.md)
