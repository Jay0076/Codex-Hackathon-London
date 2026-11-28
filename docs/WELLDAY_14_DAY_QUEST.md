# WellDay 14-Day Starter Quest
## Purpose
A gentle, game-like onboarding journey that helps members take meaningful health actions without turning wellness into a competition. The experience uses the existing WellDay cream, forest green, sage, and lime visual system; game-style nodes, routes, rewards, and locks add a sense of progression.
## Experience principles
- Reward showing up and verified participation, not health scores or body metrics.
- Keep each day small, optional, and supportive.
- Use the route as the primary progress view: completed nodes, one current node, and upcoming locked nodes.
- Make partner activities and community moments visible where they add real-world value.
- Store demo progress in the browser only; no health or wearable data is read.
## First 14 days
| Day | Theme | Activity | XP |
| --- | --- | --- | ---: |
| 1 | Check-in | Complete a wellness check-in | 20 |
| 2 | Move | Take a 10-minute walk outdoors | 15 |
| 3 | Daily | Track three mindful water breaks | 10 |
| 4 | Move | Try a five-minute mobility reset | 15 |
| 5 | Nourish | Add a colourful fruit or vegetable | 15 |
| 6 | Sleep | Set a calm bedtime reminder | 15 |
| 7 | Reflect | Celebrate what felt good this week | 20 |
| 8 | Plan | Pick a movement activity you enjoy | 20 |
| 9 | Discover | Save one nearby class or event | 20 |
| 10 | Social | Invite a friend for a walk | 25 |
| 11 | Balance | Take three unhurried breaths | 10 |
| 12 | Partner | Join yoga, Pilates, or a running group | 30 |
| 13 | Outdoor | Spend 10 minutes outside | 20 |
| 14 | Checkpoint | Review the journey and unlock a badge | 40 |
## UI structure
1. **Quest header**: Journey title, current XP, and Health Coins.
2. **Week switcher**: Week 1 — Begin and Week 2 — Build.
3. **Winding route**: Seven large day nodes per week. Completed nodes are sage, the current node is lime, and later nodes remain softly locked.
4. **Day card**: Shows the selected activity, its category, XP, and one clear action.
5. **Completion feedback**: Mark the route node complete, award XP and coins, then move attention to the next available day.
## Completion and safeguards
- Daily self-guided tasks can be explicitly marked complete in the demo.
- Partner activities should award completion only after organiser-confirmed attendance.
- The two-week checkpoint rewards reflection and plan-following, not a particular health result.
- Do not surface health-check results in leaderboards or compare members using health metrics.
## Implementation direction
The existing challenge-page game-trail UI can be extended from its six activity nodes to this 14-day data model. Keep the current browser-local persistence pattern and host-confirmed attendance boundary. The feature should be routed as the member's personal quest and remain compatible with the current Explore and activity-detail flows.
