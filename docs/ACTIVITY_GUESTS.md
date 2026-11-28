# Activity guest lists / 活动报名名单

## English

Open `index.html` for the WellDay Explore cards or `calendar.html` for the event team's catalogue. Every activity card has **See who’s going**, including calendar agendas, All activities and healthcare/fitness package lists. The dialog shows the registration count, member names, locations and **View profile** (bio and interests). Close or Escape returns to the same card without resetting the calendar/category selection.

**Join demo guest list** and **Cancel demo registration** update the card count and persist in the existing `picca.community.v1` browser store. Registration does not confirm attendance or complete challenges. The shared `communityActivities`, `communityStore` and `demoCommunityPosts` files are reused unchanged from `hmz-community`; the community page will read the same saved registrations after integration. No new packages, accounts or backend are added.

The 55 catalogue activities retain their own IDs. Their guest lists start empty; the four explicitly fictional sample activities retain their existing fictional guests. Never map an unrelated real event onto a sample event just to populate a list. Profiles and registration are local demo data, not a live attendee directory, and do not sync across browsers/devices.

Run locally with `node serve-demo.mjs` (Node 22.7+) or `python3 -m http.server 4173 --bind 127.0.0.1`, then visit `http://127.0.0.1:4173/` or `/calendar.html`. The Node preview exposes only the exact public calendar/catalogue paths in addition to the existing UI assets. Run `node --test tests/activity-guests.test.mjs tests/activity-guests-server.test.mjs`.

## 中文

WellDay 的 Explore 活动卡片和队友的 `calendar.html` 日历、全部活动、医疗／健身列表均增加 **See who’s going**。弹窗显示报名数量、姓名、所在地，点击 **View profile** 查看简介与兴趣；关闭或按 Escape 返回原卡片，不重置日期或分类。

演示报名／取消报名会更新数量，并复用 `picca.community.v1` 本地记录，方便社区模块接入后读取相同状态；报名不会被算作实际出席或完成挑战。复用社区分支原有数据模块，无需新依赖、账号或后端。

55 个活动保持独立 ID，名单初始为空，不冒用其他活动的虚构报名者。四个样例活动继续保留明确的虚构人物。当前名单和报名仅供本地演示，不是实时报名系统，不会跨浏览器或设备同步。
