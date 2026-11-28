# Activity details and organizer demo / 活动详情与主办方演示

## English

The Explore page now contains 20 fictional upcoming activities across Movement, Mindfulness, Food and Wellness. Existing sample IDs and saved registrations are preserved. Covers reuse the licensed illustrative photos already in `assets/community`; credits remain in that directory. Cards show the date, start/end time in ICT (UTC+7), venue, city, price per person and organizer.

The team's Bangkok catalogue and the example activities now share one Explore module with Calendar/List views and shared filters. List uses two photographic columns on wider screens and one column on narrow phones. Calendar shows scheduled activities on their supplied dates and groups undated appointments/classes under flexible dates. Source listings retain their own IDs, posters, fields and provider links; missing dates, times and fees stay explicitly unknown. They do not inherit fictional organizers or histories.

Open an activity through its photo or title. The detail page includes an introduction, a session outline, included items, what to bring, the full fictional venue, a prominent practical-details panel, guest registration and a linked organizer card. Past activities are view-only and do not offer registration.

Four fictional organizers each have a profile, approach, demo team, example email, upcoming sessions and three past sessions. Their histories are illustrative, not evidence of real events. All organizer email addresses use the reserved `.example` domain.

**Contact organizer** opens an accessible native dialog. **Save demo message** persists the note for that organizer in `wellday.demo.organizer-messages.v1`. Messages do not leave the browser, send email, contact a real person or generate replies. Failed writes keep the draft and previous saved messages. Escape restores focus; navigation disposes page listeners.

Run `node server/index.js` for the full app or `node serve-demo.mjs` for a static preview. The latter does not enable AI. Run `node --test tests/*.test.js tests/*.test.mjs` for the complete regression suite. No packages or new image downloads are required.

## 中文

活动页包含 20 个明确标注的虚构演示活动，保留原有样例 ID 和报名记录。封面复用已有授权照片；卡片放大展示日期、ICT 时区的起止时间、地点、城市、每人费用和主办方。

队友的 Bangkok 活动目录与示例活动共用一个 Explore 模块，通过 Calendar / List 切换并保留同一套筛选。列表在宽屏显示两列照片卡片，窄手机屏幕自适应单列；没有固定日期的预约及课程单独归入灵活日期区域。目录活动保留原 ID、封面、费用和来源链接，不附加虚构日期、主办方或历史。

点击图片或标题打开详情，可查看介绍、流程、包含项目、携带物品、完整示例地点、醒目的时间地点费用和报名名单。4 个示例主办方各有独立主页、介绍、团队、示例邮箱、近期活动及 3 条历史活动；历史活动可查看详情，不能报名。

联系入口打开演示消息弹窗，仅保存在当前浏览器，不发送邮件、不联系真实人员、不生成虚构回复。地址和邮箱均为示例，不能用于实际出行或联系。存储失败时保留草稿和已有消息。原有社区、健康与日历功能继续保留。
