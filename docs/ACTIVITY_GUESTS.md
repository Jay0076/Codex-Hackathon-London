# Activity guest lists / 活动报名名单

## English

Open `index.html` for the unified WellDay Explore page or `calendar.html` to enter its Calendar view. Calendar and List share the Bangkok source catalogue and fictional examples, filters and activity-detail routes. Eligible cards offer **See who’s going**; provider appointment listings direct users to the provider rather than a demo RSVP. The dialog shows registration counts, member names, locations and **View profile** (bio and interests). Close or Escape returns to the same card without resetting the selected date or filters.

**Join demo guest list** and **Cancel demo registration** update the card count and persist in the existing `picca.community.v1` browser store. Registration does not confirm attendance or complete challenges. The shared `communityActivities`, `communityStore` and `demoCommunityPosts` files are reused unchanged from `main`; the community detail page reads the same saved registrations. No new packages, accounts or backend are added.

The Explore card retains `main`'s image/title links to the activity detail page and its text escaping. Its existing guest-list link is replaced by one dialog button. Both community and guest-list styles load together, and navigation retains the scroll-to-top and keyboard-focus behavior from `main`.

Catalogue activities retain their own IDs. Their guest lists start empty; the four original fictional sample activities retain their existing fictional guests. Additional examples start empty. Never map an unrelated source listing onto a sample event just to populate a list. Profiles and registration are local demo data, not a live attendee directory, and do not sync across browsers/devices.

Run locally with `node serve-demo.mjs` (Node 22.7+) or `python3 -m http.server 4173 --bind 127.0.0.1`, then visit `http://127.0.0.1:4173/` or `/calendar.html`. The Node preview exposes only the exact public calendar/catalogue paths in addition to the existing UI assets. Run `node --test tests/*.test.js tests/*.test.mjs` to check both community and guest-list behavior.

## 中文

WellDay 的 Explore 通过 Calendar / List 共用活动、筛选和详情页，`calendar.html` 进入同一模块的日历视图。可报名的卡片提供 **See who’s going**，预约服务直接链接主办方／服务提供方，不提供演示报名。关闭弹窗或按 Escape 返回原卡片，不重置日期、分类及筛选。

演示报名／取消报名会更新数量，弹窗与社区详情页共享 `picca.community.v1` 本地记录；报名不会被算作实际出席或完成挑战。复用 `main` 的社区数据模块，无需新依赖、账号或后端。

适配最新 `main`：保留卡片图片、标题到活动详情页的跳转和文字安全处理，将原有名单链接替换为一个弹窗按钮。社区与名单样式同时加载，保留页面切换后的回到顶部和键盘焦点行为；直接复用主分支的共享数据模块，弹窗与社区详情页读取相同的报名记录。

目录活动保持独立 ID，名单初始为空，不冒用其他活动的虚构报名者。原来四个样例活动继续保留明确的虚构人物，其余新示例名单初始为空。当前名单和报名仅供本地演示，不是实时报名系统，不会跨浏览器或设备同步。
