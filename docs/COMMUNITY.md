# Community demo / 社区演示

## English

Branch: `hmz-community`, based on `js-app-shell`. This is a front-end-only hackathon demo with a fixed **You** identity. It does not implement accounts, authentication, real bookings, or message delivery.

### Run

No dependency installation is needed. From the project directory:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open <http://127.0.0.1:4173/#/community>. Use the same address and browser for the presentation so saved demo content is available.

### Suggested demo (about 90 seconds)

1. Open **Community**. Filter posts by topic, like a post, open it, and add a comment.
2. Choose **Create a post**. Add a title, text, optional JPG/PNG/WebP photo (up to 2 MB), and an optional linked activity. Publish it.
3. Open the linked activity or choose **See who’s going** from Explore. Browse registered guests and join or leave the demo guest list.
4. Open a guest’s profile and choose **Message**. Send a demo message and show the conversation list using the message icon in the header.
5. Open **You** in the header to see your posts and registered activities. Refresh to demonstrate persistence.

### Boundaries and handoff

- All sample members, posts, comments, and registrations are fictional. The initial message from Mali is fixture content; the app never invents automatic replies.
- Posts, likes, comments, registrations, photos, and messages are stored in this browser’s `localStorage` under `picca.community.v1`. They are not synchronized with other browsers or people.
- Registrations are RSVP states, separate from organizer-confirmed attendance. A demo registration never creates a real booking or payment.
- Guest lists show only names, fictional bios, and interests. Messages are visibly marked as local demo content and are not delivered.
- User text is HTML-escaped. Image attachments accept raster formats only. If storage is full, the write fails visibly, the previous saved state remains intact, and form text stays available to retry.
- No API keys, real personal information, third-party libraries, or account setup are required.
- Community files: `src/data/communityStore.js`, `src/pages/communityPage.js`, `src/components/communityUI.js`, and `src/community.css`. Integration changes touch the router, shell, profile, activity cards, entry point, and stylesheet link.
- The GitHub branch includes community changes on top of the original app shell. Health & AI remains separate work; the shared local preview may include it.

### Automated state checks

Requires Node.js 22.7 or newer; no packages are needed:

```sh
node --test tests/community.test.js
```

The checks cover persistence, like toggling, blank-input rejection, reversible registrations, conversation isolation, storage failure, invalid saved content, and safe rendering helpers.

## 中文

分支：`hmz-community`，基于 `js-app-shell`。本轮只做前端 Demo，统一使用 **You** 身份，无需登录。

- 社区：按话题浏览、发文字或图文帖子、关联活动、点赞和评论。
- 活动：查看报名者、查看个人主页、加入或退出演示报名名单；报名不等于实际参加。
- 私信：可从报名者、帖子作者或个人主页进入；顶部消息图标打开会话列表。
- 数据只保存在当前浏览器，不会同步给其他人；私信不会真实送达。初始消息是演示数据，不会自动生成回复。
- 图片支持 JPG、PNG、WebP，单张最多 2 MB。存储不足会明确报错，并保留已保存内容和当前表单文字。
- 在项目目录运行上面的 Python 命令后，打开 <http://127.0.0.1:4173/#/community>。现场演示请使用同一浏览器、同一地址。
- GitHub 分支只包含社区改动；Health & AI 是另一项独立工作。当前本地综合预览可以同时包含两部分。
