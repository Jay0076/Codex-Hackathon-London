# 泰国健康活动平台 Demo 工作清单
# Thailand Health Activities Platform Demo Worklist

> 目标：用一个可交互的前端 Demo，讲清楚用户如何发现泰国健康活动、个性化浏览、报名参加，并通过主办方确认的打卡推进挑战。
>
> Goal: Build an interactive front-end demo that shows how users discover health activities in Thailand, browse personalized listings, register, attend, and progress through a challenge after organizer-verified check-in.

## 1. 产品规则与范围 / Product Rules and Scope

- [ ] 首次访问依次呈现欢迎/登录、健康资料、活动偏好；完成后进入 Snack Challenge。游客可跳过资料并浏览全部活动。
  - First visits flow through welcome/sign-in, a health profile, and activity preferences before opening Snack Challenge. Guests can skip the profile and browse every activity.
- [ ] 健康资料在演示中保存在当前浏览器；身高、体重等资料只用于个人 Profile 展示，不做诊断或治疗推断。
  - In the demo, health details stay in the current browser. Height and weight appear in the personal profile and are not used for diagnosis or treatment claims.
- [ ] Thailand Guide 不属于当前信息架构；地图和交通入口保留在活动及活动详情中。
  - Thailand Guide is outside the current information architecture; map and transport links remain available from activities and event details.

- [ ] 游客和登录用户都可以浏览全部活动；登录不限制活动访问。
  - Guests and signed-in users can both browse all activities; sign-in never gates access.
- [ ] 登录用户可填写兴趣与偏好，并看到个性化推荐；游客仍可浏览完整活动列表。
  - Signed-in users can set interests and preferences and see personalized recommendations; guests still see the complete activity list.
- [ ] 活动报名不等于任务完成。只有用户参加线上或线下活动，并由主办方确认打卡后，挑战进度才推进。
  - Registration does not count as task completion. Challenge progress advances only after the user attends online or in person and the organizer verifies check-in.
- [ ] Demo 只模拟报名，不接真实支付，也不处理付款结算。
  - The demo simulates registration only. It does not connect real payments or handle settlements.
- [ ] 健康资料在正式产品中须经用户明确授权后才能接入；用户也可选择手动填写。Demo 不接真实健康数据，只展示授权和填写流程。
  - In the product, health data may be connected only with explicit user consent; users may also enter details manually. The demo does not connect real health data and only presents the consent and entry flow.
- [ ] 平台不提供医疗诊断，也不承诺治疗效果。
  - The platform does not diagnose medical conditions or promise treatment outcomes.

## 2. 页面与导航 / Pages and Navigation

- [ ] 建立统一页面框架和导航：Explore、Snack Challenge、Community、个人资料和 AI 助手入口。
  - Build a shared page shell and navigation: Explore, Snack Challenge, Community, Profile, and an AI assistant entry point.
- [ ] 活动探索提供列表/地图切换，并始终展示全量活动（符合筛选条件的活动）。
  - Explore provides list/map views and always exposes all activities that match the selected filters.
- [ ] 活动详情展示活动信息，并提供跳转地图或查看交通信息的入口。
  - Activity details show event information and provide links to a map or transport information.
- [ ] 活动地图和详情中的位置按用户位置/手动选择地点及搜索半径展示。
  - The activity map and details use the user's location or manually selected place and a chosen search radius.

## 3. 活动发现、排序与筛选 / Activity Discovery, Sorting, and Filters

- [ ] 提供列表与地图视图切换，地图点位和列表卡片使用同一份活动数据。
  - Provide list/map switching; map pins and list cards use the same activity dataset.
- [ ] 实现排序选项：为我推荐、离我最近、即将开始、最受欢迎、价格从低到高。
  - Implement sorting options: Recommended for You, Nearest, Starting Soon, Most Popular, and Price: Low to High.
- [ ] 实现筛选选项：活动类别、日期、免费/付费、活动强度、室内/户外、活动语言。
  - Implement filters: category, date, free/paid, activity intensity, indoor/outdoor, and language.
- [ ] 排序改变活动排列顺序；筛选缩小活动范围；所有选项可以组合使用并可清除。
  - Sorting changes item order; filters narrow the result set. Options can be combined and cleared.
- [ ] 登录用户的“为我推荐”根据偏好展示活动并给出简短推荐理由；游客可使用通用精选推荐或其他排序。
  - For signed-in users, Recommended for You uses preferences and shows a short reason. Guests can use general featured ordering or other sorts.

## 4. 登录与偏好 / Sign-In and Preferences

- [ ] 制作可交互的注册/登录演示界面，并允许用户以游客身份继续。
  - Build interactive sign-up/sign-in demo screens and allow users to continue as a guest.
- [ ] 新用户可选择兴趣/偏好，之后仍能浏览全量活动，并看到推荐排序与推荐理由。
  - New users can select interests/preferences, then browse all activities and see personalized sorting with recommendation reasons.
- [ ] 提供健康资料授权说明、可选的数据来源选择和手动填写界面；Demo 中不得读取真实健康数据。
  - Present health-data consent, optional source selection, and manual entry; do not read real health data in the demo.
- [ ] 对偏好和健康资料区分处理：偏好用于演示推荐；健康数据入口只做授权流程展示，不保存真实敏感信息。
  - Treat preferences and health data separately: preferences drive demo recommendations; the health-data flow demonstrates consent only and stores no real sensitive data.

## 5. 活动类型与演示数据 / Activity Types and Demo Data

- [ ] 准备有代表性的泰国健康生活活动：Spa、传统/中医相关体验、功能性食品、健康运动、公众血压/心率等无创检测。
  - Seed representative Thailand wellness activities: spa, traditional/Chinese-medicine-related experiences, functional foods, healthy exercise, and public non-invasive checks such as blood pressure/heart rate.
- [ ] 每项活动至少包含：名称、类别、图片、介绍、日期/时间、城市/地点/坐标、价格方式、主办方、语言、强度和室内/户外标签。
  - Each activity includes at minimum: title, category, image, description, date/time, city/location/coordinates, pricing type, organizer, language, intensity, and indoor/outdoor tags.
- [ ] 活动支持免费、付费、到店付费等展示；只做说明和报名状态，不收款。
  - Activities can display free, paid, or pay-at-venue options; show terms and registration state only, without collecting payment.
- [ ] 准备足够的演示活动，使地图、排序、筛选、推荐和挑战路线都能实际操作。
  - Seed enough activities to make the map, sorts, filters, recommendations, and challenge route demonstrable.
- [ ] 选择一个演示城市并配置用户位置/半径选项及地图点位。
  - Select one demo city and configure user-location/radius options and map pins.

## 6. 报名与主办方打卡 / Registration and Organizer Check-In

- [ ] 活动详情提供报名按钮；报名成功后显示清晰的确认状态。
  - Activity details include a registration action and a clear confirmation state after registration.
- [ ] 对线上和线下活动展示不同的参与说明。
  - Show distinct participation instructions for online and in-person events.
- [ ] 提供 Demo 用的主办方确认操作/状态，让观众能看到打卡由主办方确认。
  - Provide a demo organizer confirmation action/state so viewers can see that check-in is organizer-verified.
- [ ] 只有确认打卡后，活动才标记为已完成并计入挑战。
  - Mark an activity complete and count it toward the challenge only after check-in is verified.

## 7. 探吃蛇挑战与奖励 / Challenge Path and Rewards

- [ ] 用户可以把活动加入自己的挑战；活动卡片和详情页均提供加入/移除操作。
  - Users can add activities to their challenge; provide add/remove actions on cards and detail pages.
- [ ] 登录完成资料和偏好后默认进入 Snack Challenge；六个活动步骤按顺序组成贪吃蛇式挑战路径。
  - After a signed-in user completes their profile and preferences, open Snack Challenge by default; six activity steps form an ordered snake-like path.
- [ ] 每三个活动安排 Health Checkpoint 和 Bonus；只有前置活动由主办方确认后才能推进，奖励由用户领取演示。
  - Add a Health Checkpoint and Bonus after three activities; progress requires organizer confirmation, and the user claims the demo reward.
- [ ] 展示当前进度、下一节点、Bonus 和奖励预览。
  - Show current progress, the next milestone, Bonus, and reward previews.
- [ ] 未报名或未确认打卡的活动不得点亮进度。
  - Activities that are not registered for or not check-in-verified must not light up progress.
- [ ] 奖励兑换只做可交互演示，不涉及真实积分价值、交易或支付。
  - Reward redemption is interactive only and has no real points value, transaction, or payment.

## 8. 建议实现顺序 / Suggested Build Order

1. [ ] 完成欢迎/登录、健康资料和偏好流程。
   - Complete welcome/sign-in, health-profile, and preference flows.
2. [ ] 完成 Snack Challenge 默认入口、活动节点、Health Checkpoint、Bonus 和 AI 助手入口。
   - Complete the Snack Challenge landing page, activity nodes, Health Checkpoint, Bonus, and AI assistant entry.
3. [ ] 完成 Explore 的地图、列表、地点/半径、排序和筛选。
   - Complete Explore map/list, location/radius, sorting, and filters.
4. [ ] 完成活动详情、地图/交通跳转和模拟报名。
   - Complete event details, map/directions links, and demo registration.
5. [ ] 串联主办方确认打卡、挑战进度和奖励领取。
   - Connect organizer check-in confirmation, challenge progress, and reward claiming.
6. [ ] 保留 Community，并从导航和活动流程中移除 Thailand Guide。
   - Keep Community and remove Thailand Guide from navigation and activity flows.
7. [ ] 串联完整演示流程并检查空状态、错误提示和页面返回路径。
   - Connect the end-to-end demo flow and review empty states, error messages, and navigation paths.

## 9. Demo 验收清单 / Demo Acceptance Checklist

- [ ] 游客可以查看全部活动，并切换列表/地图、排序和筛选。
  - A guest can browse all activities and switch list/map, sort, and filter.
- [ ] 用户可以手动选地点/半径，并查看附近活动；活动详情能跳转地图或交通信息。
  - A user can choose a location/radius, browse nearby activities, and open map/transport information from an activity detail.
- [ ] 游客可注册/登录、选择偏好；登录后仍可看全部活动，并看到个性化推荐。
  - A guest can sign up/sign in and set preferences; after sign-in they still see all activities plus personalized recommendations.
- [ ] 用户可将活动加入挑战；报名后不会自动完成任务。
  - A user can add an activity to a challenge; registration alone does not complete the task.
- [ ] 主办方确认线上/线下参与后，挑战路线才点亮对应步骤并展示奖励。
  - Only after organizer confirmation of online/in-person attendance does the corresponding path step light up and show a reward.
- [ ] 登录用户按欢迎/登录 → Profile → Snack Challenge 流转；游客可跳过登录浏览全部活动。
  - Signed-in users follow Welcome/Sign-in → Profile → Snack Challenge; guests can skip sign-in and browse all activities.
- [ ] Challenge 节点可打开活动；报名后不自动完成，主办方确认后才点亮，Health Checkpoint 与 Bonus 可演示。
  - Challenge nodes open activities; registration does not complete a step, organizer confirmation does, and Health Checkpoint/Bonus interactions are demonstrable.
- [ ] Thailand Guide 不出现在导航和页面流程中；活动仍可打开地图和交通信息。
  - Thailand Guide is absent from navigation and page flows; activities still provide map and directions links.
- [ ] 全程不发生真实支付，不出现诊断或治疗承诺。
  - No real payment occurs and no diagnosis/treatment promises appear.

## Demo 流程 / Demo Walkthrough

**登录演示：欢迎/登录 → 填写 Profile → 选择活动偏好 → 进入 Snack Challenge → 点活动节点并进入详情 → 模拟报名并加入挑战 → 演示主办方确认 → 点亮进度 → 完成 Health Checkpoint 并领取 Bonus → 使用 AI 助手。**

**Signed-in demo: Welcome/sign in → complete Profile → choose activity preferences → open Snack Challenge → select an activity node → demo registration and add to trail → organizer confirmation → light up progress → complete Health Checkpoint and claim Bonus → open the AI assistant.**

**游客演示：欢迎页 → 游客继续 → Explore 列表/地图、地点半径、排序和筛选 → 打开活动详情及地图/交通入口。**

**Guest demo: Welcome → continue as guest → Explore list/map, location radius, sorting and filters → open event details, map, and directions.**
