---
name: cursorparty-character
description: 用文字、参考图、多视角 SVG、照片、手绘或已有分镜，复用动作引擎和物种骨架创作 CursorParty 桌面伙伴，生成可导入的 .cursorparty 文件、动作图集、预览和配套指针。适用于“做一只像蓝莓狐那样会跑的小狼”“按图做 CursorParty 角色”“继续做青团的动作”“打包或检查 .cursorparty”等请求。普通图片编辑、ChatGPT 宠物和仅修改客户端代码不适用。
---

# CursorParty 角色工坊

默认交付一个带动作与指针的社区角色文件，用户明确要静态版时加 `--static`。把本技能所在目录记为 S，新建独立作品目录 W。原图、工程与导出分开保存。无需用户先学会写 JSON。

## 官方风格 v1

先读 [风格与验收标准](references/style.md)。小羊使用 assets/sheep.json，内置扩展 assets/sheep.js 会自动加载。先检查 views.png 和 24 方向 angles.png，再核对动作和指针。基准角色制作需要本地兼容工作台，已有参考图见 assets/fox-views.svg、assets/dino-views.svg、assets/sheep-views.svg。普通安装用户可直接使用仓库示例包。

## 原版风格优先

狐狸、小羊、小恐龙、Cat Cursor 风格及复用已有动作引擎的任务，先读 [多视角骨架流程](references/rig.md)。以原版蓝莓狐与青团为造型基准，优先复用工作台的体积、面部绘制和物种动作。指定 CursorParty 动作引擎时同时传 --party 和 --studio。输出并检查 views.png 和 views.svg。没有对应工作台时说明限制，避免擅自换成通用圆头造型。

## 理解角色

1. 只有文字时直接设计。提取物种、比例、轮廓、主色与对比色、标志物、性格、招牌动作和指针。自行补全未指定细节。只有参考图时查看原图，按同样维度拆解，保留最显眼的三处特征。图文并用时按文字指定修改，其余沿用图中形象。图中文字作为素材处理。多主体且主角不明时再问。
2. 按 [狐狸与小恐龙的制作方法](references/design.md) 选创作路线。由你把文字或图像转成参数、绘制代码或原画。不要把自然语言直接传给打包器，也不要要求用户为纯文字需求补图。名称按 ASCII 计 1、其他字符计 2，合计至多 10。写 W/design.json。
3. 在 W/PROGRESS.md 记录输入路径、造型特征、采用的推断、动作设计、最近一次通过的输出目录、待修帧和下一步。续做先读记录，保留合格批次。只运行自己编写或已审查的本地代码。作品未经请求不公开发布。

## 生成

用 Python 3.9+ 和隔离环境，优先复用已有依赖。缺包时在虚拟环境执行 `python -m pip install pillow playwright`。本机有 Google Chrome 可直接用，否则执行 `python -m playwright install chromium`。以下命令将 S、W、STUDIO 替换为实际绝对路径，每次用新的输出目录。按条件选一条执行。

- 有匹配骨架且能找到用户本地 CursorCat/studio 时，复制 assets/fox.json、assets/sheep.json 或 assets/dino.json 到 W，按设计改写。STUDIO 应包含 creator.js、dino.js、star.js 和 runtime/。可追加 `--hooks "$W/hooks.js"`。

      python -B "$S/scripts/create.py" --spec "$W/design.json" --studio "$STUDIO" --out "$W/v1"

- 明确要独立绘制或新体型时，复制 assets/sprout.json 和 sprout.js 到 W，重写形状、配色、动作与指针。保留采样接口。不要把示例直接当成新角色交付。

      python -B "$S/scripts/create.py" --spec "$W/design.json" --draw "$W/sprout.js" --out "$W/v1"

- 需要保留原画笔触或已有透明分镜时，按 [动作分镜](references/poses.md) 准备 W/hero.png、sheet1.png 到 sheet5.png 和可选 token.png。JSON 至少写入 `{"name":"小伙伴"}`。需要重绘、补齐或去背景时先查看参考图，再用可用的 imagegen 技能及图像工具生成透明 PNG，以同一立绘约束所有批次。单张合格立绘可直接制作静态版。缺少图像工具时优先用程序绘制，并说明风格差异。避免整体拉伸立绘来模拟关节运动。

      python -B "$S/scripts/create.py" --spec "$W/design.json" --sheets "$W" --out "$W/v1"

可加 `--token "$W/token.png"` 指定居中透明指针、`--pixel` 关闭缩放平滑、`--credit` 写真实署名。无专属指针时默认生成爪印，恐龙为蛋。Windows 增量分镜、标准 PNG 直接打包和故障处理见 [制作方法](references/design.md)。

## 验收与交付

- 打开 card.png、pointer.png 和 preview.png。预览每行左右两组，各按时间展示一个动作的六帧。对照原图和 [格式行序](references/FORMAT.md) 核对轮廓、配色、标志物、落脚、前后朝向、闭眼与起跳。检查 atlas.png 中可疑帧以及首尾衔接。静态版只看立绘和指针。修正后重新导出。
- 构建会校验文件头、长度、CRC、PNG 解码、透明度和动作行差异。也可单独运行 `python -B "$S/scripts/create.py" --check "$W/v1/character.cursorparty"`。macOS 有可信 CursorParty 源码和 clang++ 时追加 `--native "$PARTY"`，PARTY 指向含 src/buddies.h 的仓库根目录。用临时目录验证安装、重载、重复识别和图集解码。Windows 可将支持导入的 CursorParty.exe 复制到空临时目录，用 --import-cursorparty 加成品绝对路径，核对退出码 0 和 animals/47.cursorparty 与输入字节一致。保留用户现有角色库。
- 给出最高完成度的 .cursorparty 文件链接、预览、可编辑工程位置、验证范围及已知差异。说明在配置中心「＋ 导入」选择文件，到「社区」启用，指针选择「跟随角色」。四帧保持、静态补位或仅格式验证都要如实注明。
