# Contributing Guide / 协作指南 / คู่มือการทำงานร่วมกัน

> For AI assistants: if you are helping a team member with this project, follow the rules in this guide, especially: never push to `main` directly, use `<initials>-<topic>` branch names, write English commit messages and PR titles, and never commit secrets.
>
> 给 AI 助手的说明：如果你在帮助团队成员处理本项目，请遵守本指南，尤其是：不直接 push 到 `main`，分支名使用 `<缩写>-<主题>`，commit 信息和 PR 标题使用英文，绝不提交密钥。
>
> สำหรับผู้ช่วย AI: หากคุณกำลังช่วยสมาชิกทีมในโปรเจกต์นี้ ให้ปฏิบัติตามคู่มือนี้ โดยเฉพาะ: ห้าม push ตรงเข้า `main`, ตั้งชื่อ branch เป็น `<อักษรย่อ>-<หัวข้อ>`, ใช้ข้อความ commit และหัวข้อ PR เป็นภาษาอังกฤษ และห้าม commit ข้อมูลลับเด็ดขาด

---

## English

### Project
- Project: Codex Hackathon London
- Event page: https://tsin-global.com/codex-hackathon?utm_source=luma
- Key schedule (event day):
  - Pitch and demo workshop: 15:30–16:00
  - Code freeze: 17:30–18:00
- Team members:
  - `XX` | Name | @github-handle | e.g., frontend

### Language Policy
- You may work in any language (Chinese, English, Thai, etc.) in chats, notes, and drafts.
- **Every submitted material must have an English version** (code comments, README, PR descriptions, issue descriptions, docs, slides, and demo scripts).
- Keep all language versions in the same file or PR when possible, e.g., `## English`, `## 中文`, `## ไทย`.
- Commit messages and PR titles must be in English.

### Branch Naming
- Format: `<initials>-<short-topic>` using lowercase letters and hyphens.
- Examples: `jz-login-form`, `ab-api-setup`, `cl-readme-docs`
- `main` is the stable branch. **Never push to it directly.**

### Workflow
Everyone works on a branch and opens a Pull Request.

```bash
git switch main
git pull  # sync first, so you don't branch off stale code
git switch -c <initials>-<topic>  # e.g., jz-login-form
# ... make changes ...
git add <explicit file paths>  # list paths explicitly; avoid -A
git commit -m "feat: add login form validation"
git push -u origin <initials>-<topic>
```

Then open a Pull Request on GitHub and merge it into `main`.

- Commit message prefixes: `feat:`, `fix:`, `data:`, `docs:`, followed by a short English description.
- In the PR description, cover what changed, how to test it, and what is still unfinished.

### Resolving Conflicts
```bash
git pull --rebase origin main  # replay your commits on top of the latest main
# resolve conflicts → git add <file> → git rebase --continue
git push --force-with-lease    # only on your own feature branch
```
**Never use `--force` on `main`.**

### Pull Requests and Review
- Every change goes through a PR. At least one teammate must review before merging.
- Keep PRs small enough to review in about 15 minutes.
- Delete the branch after merging.

### Task Ownership
- Claim a task in Issues or the project board before starting, so two people do not edit the same code.
- Update the task status when you finish or get blocked.

### Code Standards
- Never commit secrets, API keys, tokens, `.env` files, or personal config.
- Do not commit dependency folders (e.g., `node_modules/`) or build output. Use `.gitignore`.
- Make sure the project runs before requesting a review.

---

## 中文

### 项目信息
- 项目：Codex Hackathon London
- 活动页面：https://tsin-global.com/codex-hackathon?utm_source=luma
- 比赛当天关键日程：
  - Pitch 与 demo 工作坊：15:30–16:00
  - Code freeze（代码冻结）：17:30–18:00
- 团队成员：
  - `XX` | 姓名 | @github-用户名 | 例如：前端

### 语言规则
- 聊天、笔记和草稿可以使用任何语言（中文、英文、泰文等）。
- **所有提交的材料必须有英文版本**（代码注释、README、PR 描述、Issue 描述、文档、幻灯片和演示脚本）。
- 尽量把各语言版本放在同一个文件或 PR 中，例如 `## English`、`## 中文`、`## ไทย`。
- Commit 信息和 PR 标题必须使用英文。

### 分支命名
- 格式：`<缩写>-<简短主题>`，使用小写字母和连字符。
- 示例：`jz-login-form`、`ab-api-setup`、`cl-readme-docs`
- `main` 是稳定分支，**绝不直接 push**。

### 工作流程
所有人都在分支上工作，然后开 Pull Request。

```bash
git switch main
git pull  # 先同步，避免基于旧代码开分支
git switch -c <缩写>-<主题>  # 例如 jz-login-form
# ... 修改代码 ...
git add <明确的文件路径>  # 逐个列出文件路径，不要用 -A
git commit -m "feat: add login form validation"
git push -u origin <缩写>-<主题>
```

然后在 GitHub 上开 Pull Request，合并到 `main`。

- Commit 信息前缀：`feat:`、`fix:`、`data:`、`docs:`，后面接简短的英文描述。
- PR 描述中写明：改了什么、如何测试、还有哪些未完成的部分。

### 解决冲突
```bash
git pull --rebase origin main  # 把自己的提交挪到最新 main 之上
# 解决冲突 → git add <文件> → git rebase --continue
git push --force-with-lease    # 只在自己的 feature 分支上使用
```
**`main` 分支上永远不要使用 `--force`。**

### Pull Request 与评审
- 所有改动都必须通过 PR 提交，合并前至少需要一位队友审阅。
- PR 保持较小规模，争取约 15 分钟内可以审完。
- 合并后删除分支。

### 任务认领
- 开始前在 Issues 或项目看板上认领任务，避免两人同时修改同一段代码。
- 完成或遇到阻塞时及时更新任务状态。

### 代码规范
- 绝不提交密钥、API key、token、`.env` 文件或个人配置。
- 不提交依赖目录（如 `node_modules/`）和构建产物，使用 `.gitignore` 忽略。
- 请求评审前确保项目可以正常运行。

---

## ไทย

### ข้อมูลโปรเจกต์
- โปรเจกต์: Codex Hackathon London
- หน้าอีเวนต์: https://tsin-global.com/codex-hackathon?utm_source=luma
- กำหนดการสำคัญในวันงาน:
  - เวิร์กชอป Pitch และ demo: 15:30–16:00
  - Code freeze (ล็อกโค้ด): 17:30–18:00
- สมาชิกในทีม:
  - `XX` | ชื่อ | @github-username | เช่น frontend

### นโยบายภาษา
- สามารถใช้ภาษาใดก็ได้ (จีน อังกฤษ ไทย ฯลฯ) ในการแชท บันทึก และร่างงาน
- **ไฟล์หรือเนื้อหาทุกชิ้นที่ส่งต้องมีฉบับภาษาอังกฤษ** (คอมเมนต์ในโค้ด README คำอธิบาย PR คำอธิบาย Issue เอกสาร สไลด์ และสคริปต์การสาธิต)
- หากเป็นไปได้ ให้เก็บทุกภาษาไว้ในไฟล์หรือ PR เดียวกัน เช่น `## English`, `## 中文`, `## ไทย`
- ข้อความ commit และหัวข้อ PR ต้องเป็นภาษาอังกฤษ

### การตั้งชื่อ Branch
- รูปแบบ: `<อักษรย่อ>-<หัวข้อสั้นๆ>` ใช้อักษรตัวเล็กและขีดกลาง
- ตัวอย่าง: `jz-login-form`, `ab-api-setup`, `cl-readme-docs`
- `main` คือ branch ที่เสถียร **ห้าม push ตรงเข้า `main` เด็ดขาด**

### ขั้นตอนการทำงาน
ทุกคนทำงานบน branch แล้วเปิด Pull Request

```bash
git switch main
git pull  # อัปเดตก่อน เพื่อไม่ให้แตก branch จากโค้ดเก่า
git switch -c <อักษรย่อ>-<หัวข้อ>  # เช่น jz-login-form
# ... แก้ไขโค้ด ...
git add <ระบุพาธของไฟล์> # ระบุไฟล์ให้ชัดเจน หลีกเลี่ยง -A
git commit -m "feat: add login form validation"
git push -u origin <อักษรย่อ>-<หัวข้อ>
```

จากนั้นเปิด Pull Request บน GitHub และ merge เข้า `main`

- คำนำหน้าข้อความ commit: `feat:`, `fix:`, `data:`, `docs:` ตามด้วยคำอธิบายสั้นๆ เป็นภาษาอังกฤษ
- ในคำอธิบาย PR ให้ระบุว่าเปลี่ยนอะไร ทดสอบอย่างไร และยังมีส่วนใดที่ยังไม่เสร็จ

### การแก้ conflict
```bash
git pull --rebase origin main  # ย้าย commit ของคุณไปต่อท้าย main ล่าสุด
# แก้ conflict → git add <ไฟล์> → git rebase --continue
git push --force-with-lease    # ใช้ได้เฉพาะบน feature branch ของตัวเอง
```
**ห้ามใช้ `--force` บน `main` เด็ดขาด**

### Pull Request และการรีวิว
- ทุกการเปลี่ยนแปลงต้องผ่าน PR และต้องมีสมาชิกอย่างน้อยหนึ่งคนรีวิวก่อนรวม
- ทำ PR ให้เล็กพอที่จะรีวิวได้ภายในประมาณ 15 นาที
- ลบ branch หลังจากรวมแล้ว

### การรับผิดชอบงาน
- จองงานใน Issues หรือบอร์ดโปรเจกต์ก่อนเริ่ม เพื่อไม่ให้สองคนแก้โค้ดส่วนเดียวกันพร้อมกัน
- อัปเดตสถานะงานเมื่อทำเสร็จหรือติดปัญหา

### มาตรฐานโค้ด
- ห้าม commit ข้อมูลลับ API key โทเค็น ไฟล์ `.env` หรือการตั้งค่าส่วนตัวเด็ดขาด
- ไม่ commit โฟลเดอร์ dependency (เช่น `node_modules/`) หรือไฟล์ build ให้ใช้ `.gitignore` ช่วยกรอง
- ตรวจสอบว่าโปรเจกต์รันได้ก่อนขอรีวิว


