# CursorParty 角色工坊

用一句话或一张参考图，在 Codex 中制作能跟着鼠标走、趴下睡觉、醒来伸懒腰的 [CursorParty](https://cursor.party) 桌面伙伴。技能会生成透明立绘、配套指针和 20 组动作，打包为一个可直接导入的 `.cursorparty` 文件。

## 新角色 · 云朵

小羊的卷毛跟着躯干起伏，耳朵在跑动时轻摆。睡着时会把头转向镜头，指针是一片三叶草。

<img src="examples/sheep/card.png" alt="奶油色小羊云朵" width="200"> <img src="examples/sheep/pointer.png" alt="三叶草指针" width="64">

[下载云朵](https://github.com/homxuwang/cursorparty-character-skill/raw/refs/heads/main/examples/sheep/sheep.cursorparty) · [动作预览](examples/sheep/preview.png) · [24 方向检查图](examples/sheep/angles.png) · [多视角 SVG](assets/sheep-views.svg) · [风格规范](references/style.md)

> $cursorparty-character 以云朵为基准做一只奶油色小羊，保留可可色脸、垂耳和小蹄子，配三叶草指针。

本地有兼容 Fox Lab 工作台时，可用以下命令复现角色。工作台路径由 STUDIO 指定。无需工作台即可下载上面的成品直接导入。

```sh
python -B scripts/create.py --studio "$STUDIO" --spec assets/sheep.json --out cloud --credit "homxuwang | https://github.com/homxuwang/cursorparty-character-skill | CC BY 4.0 https://creativecommons.org/licenses/by/4.0/"
```

## 蓝莓狐和青团

| 蓝莓狐 · 爪印指针 | 青团 · 恐龙蛋指针 |
| :---: | :---: |
| <img src="examples/fox/card.png" width="188" alt="蓝紫色小狐狸，奶油色尾尖"><img src="examples/fox/pointer.png" width="44" alt="爪印"> | <img src="examples/dino/card.png" width="188" alt="薄荷绿小剑龙，珊瑚色背板"><img src="examples/dino/pointer.png" width="44" alt="恐龙蛋"> |
| [下载蓝莓狐](https://github.com/homxuwang/cursorparty-character-skill/raw/refs/heads/main/examples/fox/fox.cursorparty) · [查看动作](examples/fox/preview.png) · [设计参数](assets/fox.json) | [下载青团](https://github.com/homxuwang/cursorparty-character-skill/raw/refs/heads/main/examples/dino/dino.cursorparty) · [查看动作](examples/dino/preview.png) · [设计参数](assets/dino.json) |

在 CursorParty 配置中心点击 **＋ 导入**，选择下载的角色包，在「社区」启用。指针选择「跟随角色」即可使用配套图案。体验成品无需安装 Codex 或 Python。

## 同一只角色，八个朝向

八个角度均由同一套骨架、体积和物种绘制代码生成。点击查看可缩放的 SVG。正面、侧面和背面各有一个隐藏的校准椭圆，可调节头骨与躯干比例。

[![蓝莓狐八方向](examples/fox/views.png)](assets/fox-views.svg)
[![青团八方向](examples/dino/views.png)](assets/dino-views.svg)

[多视角制作与校准教程](references/rig.md) · [蓝莓狐 SVG](assets/fox-views.svg) · [青团 SVG](assets/dino-views.svg)

[![云朵八方向](examples/sheep/views.png)](assets/sheep-views.svg)

## 安装 Skill

在终端中执行以下命令。已有同名技能时请先备份本地改动。

```sh
git clone https://github.com/homxuwang/cursorparty-character-skill.git "$HOME/.codex/skills/cursorparty-character"
```

也可以[下载 ZIP](https://github.com/homxuwang/cursorparty-character-skill/archive/refs/heads/main.zip)，解压后将包含 `SKILL.md` 的目录改名为 `cursorparty-character`，放进用户主目录的 `.codex/skills/`。重新打开 Codex，在新对话中输入 `$cursorparty-character`。

## 两种创作方式

### 文字生成 · 蓝莓狐

> $cursorparty-character 做一只叫蓝莓狐的小狐狸。蓝紫色的毛，奶油白的尾尖，尖耳朵，额头一颗小星斑。等鼠标停下来时偶尔抖耳朵，跑起来尾尖慢半拍。配一个同色爪印指针，给我完整动作和可导入的角色包。

<details>
<summary>展开蓝莓狐的动作预览</summary>

![蓝莓狐的待机、跑步、睡眠、出爪、翻滚及背面动作](examples/fox/preview.png)

</details>

### 参考图创作 · 小剑龙青团

附上[青团立绘](examples/dino/card.png)或自己的参考图，说明哪些特征要保留、哪些可以修改。

> $cursorparty-character 按参考图做一只叫青团的小剑龙。保留圆口鼻、薄荷绿身体、浅黄色肚皮和七块珊瑚色背板。背板要跟着脊柱和尾巴运动，趴下时收起四脚，睡着后轻轻呼吸。指针用带斑点的恐龙蛋。

<details>
<summary>展开青团的动作预览</summary>

![青团的待机、跑步、睡眠、跳跃及背面动作](examples/dino/preview.png)

</details>

## 制作与复现

Codex 负责理解描述和参考图，编写角色参数、绘制脚本或准备分镜。导出工具把每个动作采样为 12 个帧位，按 20 行排列成透明图集。CursorParty 负责播放和镜像。角色包内只有图片和说明。

- **原版造型**　有兼容 Fox Lab 时使用 `--studio`，用 `--reference assets/fox-views.svg` 或对应物种的 SVG 校准。另有 CursorParty 私有源码时可追加 `--party` 复用客户端基础动作。两种方式共用原版物种绘制器。八视角用于制作和检查，导入后按社区图集播放。
- **独立绘制**　仓库自带可修改的 [Canvas 角色模板](assets/sprout.js)，无需 Fox Lab。下方命令可独立测试导出流程。
- **已有工作台**　蓝莓狐和青团的展示包使用本地 Fox Lab 渲染。仓库提供参数和成品，不包含该运行时。精确复现需要兼容的本地工作台，独立绘制的效果会有差异。
- **手绘素材**　可按[分镜表](references/poses.md)准备透明立绘和五组动作图。只有一张图时，可请 Codex 补画动作或生成静态版。重绘复杂原画需要可用的图像生成工具。

在仓库根目录用 Python 3.9+ 虚拟环境运行，输出目录须为空。

```sh
python -m pip install pillow playwright
python -m playwright install chromium
python -B scripts/create.py --spec assets/sprout.json --draw assets/sprout.js --out output
python -B scripts/create.py --check output/character.cursorparty
```

[技能说明](SKILL.md) · [狐狸与恐龙的制作过程](references/design.md) · [文件格式](references/FORMAT.md)

## 作者与署名

作者为 [homxuwang](https://github.com/homxuwang)。

- 技能代码采用 [MIT](LICENSE)。分发代码或其重要部分时请保留版权和许可声明，包括[上游声明](LICENSE-upstream.txt)。
- 本仓库原创教程、README、角色设计参数和 examples 中的原创示例采用 [CC BY 4.0 国际署名协议](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)。分享原作或改编作品时请注明作者、来源和协议，并说明修改。第三方素材按其原许可使用。
- 使用工具独立创作的角色由创作者自行决定授权。使用他人参考图时请确认相应的使用权限。

署名示例

> 蓝莓狐 © 2026 [homxuwang](https://github.com/homxuwang/cursorparty-character-skill)，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，本次修改了毛色和指针。
