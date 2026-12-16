# MoveProof · Final project design

Manoj Harridoss and Kavya Korem · Northeastern University CS 5610

## Project description

Student renters often have scattered room photos and notes when they move into or leave an apartment. They may also have to track a shared deposit while roommates move out on different dates. MoveProof provides an **Inspection Journal** for apartment conditions and a **Roommate Deposit Tracker** for agreed deductions and refunds. Renters use the journal to keep room-by-room records and compare two inspections. They use the tracker to record what each roommate contributed, how agreed deductions are allocated, and what each roommate has received.

## Personas

| Persona                     | Situation                                                                                                           | What they need                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Maya Chen, student renter   | Maya moves into a shared apartment and wants a record of the condition before unpacking.                            | A dated record by room, with a comparison she can print when she moves out.        |
| Daniel Ortiz, co-op student | Daniel is moving for a co-op. Two roommates paid different shares of a deposit, and refunds arrive in installments. | One view of agreed deductions, each roommate’s payments, and the expected balance. |

## User stories

### Manoj · Inspection Journal

- As Maya, I want to create, edit, and delete an inspection with an apartment name, date, type, and room observations so I can maintain a dependable record.
- As Maya, I want to filter inspections by apartment, type, or date and sort oldest first so I can find an earlier observation. I want to see which filters are active and clear them easily.
- As Maya, I want to pick a move-in and move-out inspection for the same apartment and compare the room conditions so I can review changed conditions and missing observations.
- As Maya, I want to print the side-by-side comparison so I can reference it during a move-out conversation.

### Kavya · Roommate Deposit Tracker

- As Daniel, I want to create, edit, and delete a settlement with an apartment name, roommate contributions, and agreed deductions so I can keep an accurate account of the deposit.
- As Daniel, I want to assign a deduction to one roommate or divide it equally so each person can see their expected refund.
- As Daniel, I want to record, edit, or remove dated payments and follow-up notes so I can see what each roommate has received.
- As Daniel, I want to filter settlements by refund status so I can quickly see which deposits still have an outstanding balance.

## Design mockups

### Sign-in and demo entry

A renter can open the synthetic demo, sign in, or create an account from one screen.

![MoveProof landing page with sign-in form and a demo entry button](sign-in.png)

### Inspection journal

The page heading and the actions for adding an inspection or starting a comparison come first. The **Find inspections** fieldset groups the apartment, type, date, and sort controls. Results show the active filters and the matching record count before the inspection cards.

![Final journal with Beacon Street Apartment selected and records sorted oldest first](inspection-journal-final.webp)

### Inspection editor

An inspection has room observations with consistent room names, a condition, optional notes, and optional photo links.

![Inspection editor showing apartment, date, type, and a room observation](inspection-form.png)

### Inspection comparison

The two dates remain visible above the room observations. Changes and absent observations receive distinct text labels. Print styling keeps the heading and table.

![Room-by-room comparison with a changed living room condition and missing hallway observation](inspection-comparison.png)

### Roommate Deposit Tracker concept

The settlement view shows the total deposit, agreed deductions, payments received, and the balance for each roommate. The payment timeline records the date, recipient, and amount of each installment.

![Design mockup showing a per-roommate refund breakdown and two installment payments](deposit-tracker-mockup.png)

### Implemented settlement detail

The demo settlement includes a shared deduction, an individual deduction, and partial refund payments. Each roommate’s balance is calculated independently using integer cents.

![Implemented Deposit Tracker showing both roommate balances and the refund history](deposit-tracker.png)

## Data and responsibilities

| Workflow                         | Full-stack scope                                                                                                        | MongoDB collection   |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Inspection Journal · Manoj       | React forms, journal and comparison, Express validation and endpoints, ownership-scoped CRUD, synthetic inspection data | `inspections`        |
| Roommate Deposit Tracker · Kavya | React settlement forms and ledger, Express validation and endpoints, ownership-scoped CRUD, synthetic settlement data   | `depositSettlements` |

The workflows each keep their own apartment label and own records. Express provides shared authentication, and each feature uses the authenticated user ID to scope queries. A settlement calculates its own balances from contribution, allocated deduction, and payment amounts recorded within that settlement. The journal computes changes from the two selected inspection records.

## Implementation details

The project uses Node.js, Express with ES modules, client-rendered React with Hooks, the native MongoDB driver, and Passport sessions. Each React component has its own file and declares its props with PropTypes. Component-specific styles use CSS Modules, with a shared global stylesheet for design tokens and base controls.

## Final iteration

The [usability study](USABILITY-STUDY.md) combines the findings from Manoj's and Kavya's three sessions each. The journal groups filters under a visible heading, sorts oldest first across all pages, and summarizes applied filters with a reset action. The inspection editor requires an explicit condition, spells out the selected date, and suggests room names from a matching move-in inspection. The settlement editor explains how to enter contributions, deductions, and refunds.

The journal aligns headings and controls on a shared grid. Controls wrap on narrow screens in the same order as the keyboard flow. Instrument Serif sets the page titles, and DM Sans is used for forms, controls, and record details. Dark green marks primary actions, outlined buttons mark secondary actions and cancellation, and rust marks deletion.

The journal uses labeled native controls, a results status announcement, and a visible keyboard focus indicator. Focus moves to a new room's first input after adding it and to the result heading after running a comparison. Inspection and settlement delete confirmations open with focus on **Cancel** and return focus to the original button if canceled. The comparison and roommate tables can be scrolled from the keyboard.

### Study contributions

| Moderator       | Study focus                                                             | Design decisions informed by the study                                                                         |
| --------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Manoj Harridoss | Account setup and inspection and settlement tasks across three sessions | Oldest-first search, visible filter state, clearer deposit field guidance, and more visible actions.           |
| Kavya Korem     | Saving move-in and move-out observations in three sessions              | Explicit condition selection, a date written in words, and move-in room name suggestions for move-out records. |

See the [task results and findings](USABILITY-STUDY.md#task-results) for both sets of sessions.

### Validation

- `npm run lint`, `npm run format:check`, and `npm run build` passed.
- Browser checks against a local MongoDB covered the keyboard flow, filtering and sorting across pages, comparison, required room conditions, the written date preview, move-in room suggestions, and creating, viewing, editing, and deleting records in both workflows. The demo displayed 1,000 inspections and 1,000 settlements.
- Axe reported zero violations and zero items requiring review across 11 states, including sign-in, demo and filtered lists, editors, detail pages, room suggestions, and comparison results.
