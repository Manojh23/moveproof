# MoveProof usability study

Manoj Harridoss and Kavya Korem · CS 5610 Web Development

## Sessions

Each team member moderated three sessions with student renters in December 2026. Participants used the app in their own browsers and talked through what they were doing. Because the two studies used different tasks and did not collect identical ratings, the results are presented separately.

| Moderator       | Participants | What they tried                                                                   | What we observed                                                                                                                                                                                                      |
| --------------- | -----------: | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Manoj Harridoss |            3 | Explain the app, create an account, and work through inspection and deposit tasks | All three created and deleted a settlement. Two created and edited an inspection. Suggestions included making older inspections easier to find, writing clearer form instructions, and making actions easier to spot. |
| Kavya Korem     |            3 | Save a move-in inspection, add a second room, and save a move-out observation     | All three finished every task. Every rating was 4 or 5 out of 5. The moderator identified three places where the form could better prevent data entry mistakes.                                                       |

## What changed

| Finding                                                                 | Design response                                                                                                                                                  |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Finding older inspections took effort even with filters.                | The journal groups filters in one place, sorts oldest first across pages, shows the active filters and result count, and offers a clear reset.                   |
| A new room started with “Good” selected.                                | New rooms require an explicit condition choice before saving. Existing records retain their saved conditions.                                                    |
| Matching room names across inspections depended on memory.              | Move-out entries can suggest room names from the most recent matching move-in inspection on or before the selected date. Users can still enter a different name. |
| The numeric date format could be misread.                               | The inspection form spells out the selected date below the date controls.                                                                                        |
| Participants asked for clearer deposit fields and more visible actions. | The editor explains contributions, deductions, payments, and notes. Delete confirmations have labeled buttons and put keyboard focus on Cancel.                  |

The sessions show where these renters hesitated or asked for help. We used those observations to refine the two workflows. The [design document](DESIGN.md#validation) records the engineering checks on the revised app.
