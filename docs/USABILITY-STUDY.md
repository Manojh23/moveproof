# MoveProof usability study summary

Manoj Harridoss and Kavya Korem · CS 5610 Web Development

## Method

Manoj Harridoss and Kavya Korem each moderated three sessions with student renters in December 2026. Participants used the app in their own browsers and talked through what they were doing. The two studies used different tasks and collected different ratings, so their results are reported separately. The full reports and session recordings are reserved for course staff.

| Moderator       | Participants | What they tried                                                                   | What we observed                                                                                                                                                                                                      |
| --------------- | -----------: | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Manoj Harridoss |            3 | Explain the app, create an account, and work through inspection and deposit tasks | All three created and deleted a settlement. Two created and edited an inspection. Suggestions included making older inspections easier to find, writing clearer form instructions, and making actions easier to spot. |
| Kavya Korem     |            3 | Save a move-in inspection, add a second room, and save a move-out observation     | All three finished every task. Every rating was 4 or 5 out of 5. The moderator identified three places where the form could better prevent data entry mistakes.                                                       |

## Task results

### Manoj's journal and deposit sessions

Manoj asked renters to explain the app, create an account, and work with their inspection and deposit records. The counts below include tasks completed with moderator prompts. Tasks were shown to different numbers of participants.

| Task                                  | Completed | Tried |
| ------------------------------------- | --------: | ----: |
| Explain the app and create an account |         3 |     3 |
| Create, view, and edit an inspection  |         2 |     2 |
| Delete an inspection                  |         1 |     1 |
| Create, view, and delete a settlement |         3 |     3 |
| Edit a settlement                     |         2 |     2 |

Two participants gave numerical ratings for some tasks, and one described the app as easy to understand without giving a score. The sessions did not use a common rating for each task. Participants asked for clearer deposit fields, easier-to-spot actions, and a quicker way to find older inspections.

### Kavya's inspection sessions

On December 1, 2026, Kavya observed three student renters using fresh accounts in their own browsers. She asked them to think aloud as they saved a kitchen inspection, saved a second inspection with a kitchen and a bedroom, and recorded a move-out inspection with a note about a leaking sink. Each participant rated effectiveness and ease on a five-point scale.

| Task                                   | Completion | Mean effectiveness | Mean ease |
| -------------------------------------- | ---------: | -----------------: | --------: |
| Save a one-room move-in inspection     |        3/3 |           5.00 / 5 |  4.67 / 5 |
| Save a two-room move-in inspection     |        3/3 |           4.67 / 5 |  4.33 / 5 |
| Save a move-out inspection with a note |        3/3 |           4.33 / 5 |  4.67 / 5 |
| Overall rating                         |            |           4.33 / 5 |  4.67 / 5 |

Participants completed all nine task attempts and did not report a problem. Kavya's review of the form identified three potential mistakes: accepting the default condition without reviewing it, spelling the same room differently at move-out, and misreading a numeric date. The design responses below come from her review of those risks.

## What changed

| Evidence            | Finding                                                                 | Design response                                                                                                                                                  |
| ------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Manoj's sessions    | Finding older inspections took effort even with filters.                | The journal groups filters in one place, sorts oldest first across pages, shows the active filters and result count, and offers a clear reset.                   |
| Manoj's sessions    | Participants asked for clearer deposit fields and more visible actions. | The editor explains contributions, deductions, payments, and notes. Delete confirmations have labeled buttons and put keyboard focus on Cancel.                  |
| Kavya's form review | A new room started with “Good” selected.                                | New rooms require an explicit condition choice before saving. Existing records retain their saved conditions.                                                    |
| Kavya's form review | Matching room names across inspections depended on memory.              | Move-out entries can suggest room names from the most recent matching move-in inspection on or before the selected date. Users can still enter a different name. |
| Kavya's form review | The numeric date format could be misread.                               | The inspection form spells out the selected date below the date controls.                                                                                        |

The [design document](DESIGN.md#validation) records the keyboard and axe checks on the revised app.
