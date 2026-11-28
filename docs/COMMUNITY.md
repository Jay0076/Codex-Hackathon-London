# WellDay community demo / 社区演示

## English

Branch: `hmz-community`. The community is fitted to the mobile-first WellDay UI merged in #10. It preserves interest onboarding, activity filters, and recommendation ordering. This is a no-login front-end demo with a fixed **You** identity.

### Run

No dependency installation is needed. From the project directory:

```sh
node serve-demo.mjs
```

Requires Node.js 22.7 or newer, without any packages. Open <http://127.0.0.1:4173/#/community>. Keep the same browser and address during the presentation so saved content stays available. This loopback-only server supports video seeking; the separate local Health & AI server can share `server/publicFiles.js` as described below.

### Suggested demo

1. Open **Community**. It shows 16 fictional stories and 57 sample comments in a two-column feed with licensed photographic covers.
2. Search a title, author, topic, hashtag, or activity name and combine it with topic buttons. All posts stay in one feed; photos and videos are attachments inside posts, with no separate media sections. Clear the search or reset topic filters from the empty state.
3. Open a story. Browse its photo gallery, play the short nature video, like the post, and add a comment.
4. Choose **Create a post**. Add a title, text, up to six media attachments, and an optional activity. Photos can be JPG, PNG, or WebP up to 5 MB each. A post can include one MP4/WebM video up to 20 MB alongside photos; total attachments must stay under 30 MB.
5. Publish and refresh. Text, photos, videos, likes, and comments remain available on this device. A video badge opens a real playable video, not an animated placeholder.
6. In **Explore**, open an activity using its cover, title, or **See who’s going**. Browse registered guests, open a profile, and choose **Message**. The header message icon opens conversations.
7. **You** retains the team's latest guest/demo-sign-in and preference flow. Community browsing and posting do not require that optional demo sign-in. Choose **Your community profile** underneath the page to see your own posts and registrations.

### Event-team handoff

The event collection and verification remain teammate-owned. The community does not scrape or replace their event data.

```js
import { setCommunityActivities } from './data/communityActivities.js';

// Before rendering, pass the event team's records using the shared Activity fields.
setCommunityActivities(events);
// Link an event card/detail action to `#/activity/${encodeURIComponent(event.id)}`.
```

Use a stable string `id` and the shared `title`, `description`, `startsAt`, `placeName`, and `category` fields. The detail page uses that ID to look up registrations and related stories. New event IDs start with an empty guest list; they never inherit fictional attendees from another event. Calling `setCommunityActivities` changes the community catalogue only; the event team keeps ownership of Explore's source and ranking.

The existing activity-card renderer demonstrates the integration without changing its recommendation-reason argument. Registration remains separate from actual attendance or organizer verification.

### Storage and media

- The small post, like, comment, registration, and message metadata lives in `localStorage` under `picca.community.v1`.
- Uploaded photos and videos are stored as browser-local blobs in IndexedDB `picca.community.media`. They remain playable after refresh without putting large video strings into localStorage.
- Existing demo data is upgraded additively. User-created posts, comments, likes, and registrations are preserved when the expanded sample feed appears.
- Uploaded media object URLs are released on navigation. Failed publishes keep the draft and roll back only the newly created unpublished attachments.
- Text is HTML-escaped, media paths are restricted, and raster/video file types and sizes are checked. No SVG, HTML, external arbitrary media URL, or account setup is accepted.
- Sample photos and the six-second video are packaged locally (about 2.1 MB total); the feed does not need an image CDN during the demo. Photographer and source credits are in `assets/community/credits.json`.
- Sample posts and people are fictional; their stock photos are illustrative and are not evidence of real visits or attendance. Sample engagement counts are fixtures.
- No real bookings, payments, synchronization, or message delivery occur. The initial message from Mali is fixture content; the app does not generate automatic replies.

### Integration with a restricted static server

If combining this branch with the Health & AI server, allow only these public media paths in addition to `/src/*.js` and `/src/*.css`:

```js
const communityAsset = /^\/assets\/community\/[a-z0-9-]+\.(webp|jpg|jpeg|png|mp4|webm)$/.test(path);
```

Serve them from the resolved `assets/community` directory with correct `image/webp`, `image/jpeg`, `image/png`, `video/mp4`, or `video/webm` MIME types. Keep configuration, server code, tests, and repository metadata private. The shared local preview already includes this narrowly scoped allowlist; the community branch does not bundle the teammate-owned health backend or credentials.

### Verification

Requires Node.js 22.7 or newer, with no packages:

```sh
node --test tests/community*.test.js
```

State checks cover search combinations, media validation, safe rendering, additive migration, failed storage writes, reversible registrations, message isolation, and event-team IDs. Browser checks cover mixed uploads and refresh, galleries and video playback, filtering, the latest preferences flow, and two-column layouts from 320 px to desktop.

## 中文

社区保存在 `hmz-community` 分支，适配队友 #10 合入的最新 **WellDay** 手机优先界面；保留兴趣偏好、活动筛选和推荐逻辑。本轮无需登录，统一使用 **You** 身份。

- 首页固定两列并排展示，包含 16 条虚构帖子、57 条样例评论和本地摄影封面。
- 搜索可匹配帖子、作者、话题、标签和关联活动，并可组合话题筛选。所有帖子在同一个信息流展示；图片和视频是帖子里的附件，没有独立的图片／视频栏目。
- 帖子支持最多 6 个附件，可混合图片与 1 个视频；图片每张最多 5 MB，视频最多 20 MB，总计不超过 30 MB。支持多图切换和真实视频播放。
- 上传媒体保存在当前浏览器的 IndexedDB；帖子、互动、报名和演示私信的文字数据保存在 localStorage。刷新后保留，但不会同步给其他用户。
- 升级样例内容时保留用户已有帖子、评论、点赞和报名。演示私信不会真实送达，也不会自动编造回复。
- 活动数据继续由队友负责。队友在渲染前调用上面的 `setCommunityActivities(events)`，并从活动卡片或详情链接到 `#/activity/<活动ID>`，即可显示对应报名名单；新活动不会冒用其他活动的演示报名者。
- **You** 页保留队友最新的游客／演示登录与偏好流程；社区浏览和发帖无需使用这个可选的演示登录。页面下方 **Your community profile** 可进入社区个人主页。
- 摄影封面和短视频共约 2.1 MB，均为说明性素材，来源与摄影师见 `assets/community/credits.json`。样例帖子、人物和互动数字均属演示内容。
- 本地综合预览保留 Health & AI；若合并其严格静态服务器，需要按上文放行固定的社区媒体目录和 MIME 类型。社区分支不包含健康后端或密钥。
