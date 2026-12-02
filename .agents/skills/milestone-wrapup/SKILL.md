---
name: milestone-wrapup
description: >-
  Standard milestone wrap-up playbook for video production projects. Audits scratch
  and download folders for validated assets, syncs single-project AGENTS.md and
  locked docs, archives superseded drafts, and distills new workflows or anti-pitfalls
  into workspace skills or rules. Use whenever the user asks to "收尾", "阶段性收尾",
  "整理落盘", or wrap up a production milestone before compacting or pausing.
---

# Milestone Wrap-Up（阶段性收尾标准动作）

本 Skill 将「阶段性收尾」固化为可执行的标准化检查与落盘流程，避免长对话结束或 `/compact` 后出现有效素材遗留在临时区、项目文档前后打架、或跑通的新链路没有沉淀的问题。

## 核心铁律

1. **严禁只做口头文字总结**
   - 收到「收尾 / 阶段性收尾」指令后，必须先实际扫描临时区、下载区与正式项目目录，列出**逐项可执行的收尾落盘清单**。
2. **先列清单、经用户确认后再一次性执行**
   - 遵循工作区 `AGENTS.md` 保存约定：盘点阶段只读，不擅自写入或覆盖项目文件；待用户回复“执行 / 可以”后一次性落盘并做磁盘校验。
3. **归档边界清晰**
   - 已被新方向取代的旧版脚本、旧分镜、淘汰小样移入 `归档草稿 ai不用看/`（或保留在临时区不入正式目录），严禁与最新定稿混放。

---

## 标准收尾四步法

### 第一步：盘点并落盘有效素材与可复用源码
逐项检查以下来源中“已验证过关但尚未存入正式项目目录”的产物：
- 对话临时区（`<Artifact Directory Path>/scratch/`）中的渲染 MP4、关键帧静帧、音频 WAV、Remotion / Three.js 源码；
- 浏览器下载目录或外部拉取的开源代码、贴图与参考素材；
- 正式目录内需要清理或移入 `归档草稿 ai不用看/` 的过时文档。

在清单中写明每项文件的：**源路径 → 目标路径 → 保留/归档理由**。

### 第二步：刷新单期项目 `AGENTS.md` 与定稿文档
检查当前单期项目根目录下的 `AGENTS.md`（Single Source of Truth）及核心定稿文档，确保以下信息完全同步、互不打架：
- **最新拍板的脚本版本与文件路径**（标明旧版已归档）；
- **最新锁定的视觉骨架、主制作引擎与成本/额度分配**；
- **已验证过关的资产清单与绝对/相对路径**；
- **明确标记「已确认 / 待定 / 已取消」的条目**，避免下次开新对话误用被否决的旧设定；
- **下一阶段的具体起点与前置待办**（对照 OpenMontage 对应阶段指南核对）。

### 第三步：沉淀或更新 Skill / 工作区规则
回顾本轮推进中是否产生了可跨项目复用的经验：
- 新跑通的制作管线、渲染参数或避坑经验 → 更新或新建工作区 `.agents/skills/<skill-name>/SKILL.md`；
- 用户明确强调的长期协作原则或红线 → 写入工作区根目录 `AGENTS.md`；
- 若本轮无新增可复用经验，在清单中明确写明「本轮无需更新 Skill / 规则」，不强行凑数。

### 第四步：执行落盘与磁盘校验
用户确认清单后，一次性执行拷贝、归档与文档更新，并运行终端校验（如 `ls -lh` 检查每个落盘文件的大小与时间戳）：
- 只把**实际执行并校验通过**的文件标为“已落盘”；
- 把本次新增/更新的所有关键文件以可点击 `file://` 链接汇总发回对话；
- 最后用 1–2 句话标明下次恢复工作时的直接起点（如需释放上下文，可提示使用 `/compact`）。
