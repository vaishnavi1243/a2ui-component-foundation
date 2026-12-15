# Component request: the gap-to-component format

Draft. When the host app (Ask ARKA) cannot answer with an existing component, it opens an input modal, collects the
fields below, and submits one `ComponentRequest`. The request is data only. It never carries code, and it never goes
live by itself: it becomes a ticket or a pull request, is reviewed, released, and only then appears in the catalogue.

## Flow

1. The agent finds no catalogue component that fits (or only a poor fit) and records why.
2. The host shows the modal, pre-filled from the agent's `gap` and the user's original question.
3. The user confirms or edits the fields and submits. The user meanwhile gets the closest existing component and a Notice.
4. The request is stored and a ticket opened. A coding agent may turn it into a pull request (see "What a pull request must contain").
5. After review and release, the catalogue document is republished and the agent can use the new component.

## The request

```json
{
  "requestId": "cr_2026-12-15_0001",
  "status": "SUBMITTED",
  "kind": "CHART",
  "name": "FunnelChart",
  "question": "Show how many leads reach each sales stage this quarter",
  "gap": {
    "triedComponents": ["BarChart", "Waterfall"],
    "whyNotEnough": "Bars do not show stage-to-stage drop-off as a share of the previous stage."
  },
  "data": {
    "shape": "ORDERED_STAGES",
    "fields": [
      { "name": "stage", "type": "string", "role": "category" },
      { "name": "count", "type": "number", "role": "value", "unit": "leads" }
    ],
    "sample": [
      { "stage": "Lead", "count": 1200 },
      { "stage": "Qualified", "count": 640 },
      { "stage": "Proposal", "count": 280 },
      { "stage": "Won", "count": 96 }
    ],
    "maxRows": 12
  },
  "interactions": ["HOVER_DETAIL", "DRILL"],
  "businessStory": "Leads fall hardest between Qualified and Proposal, so that is where the team should look first.",
  "requestedBy": { "userId": "u_123", "app": "ask-arka" },
  "createdAt": "2026-12-15T09:30:00Z"
}
```

## Fields

| Field | Required | Meaning |
| --- | --- | --- |
| `requestId` | yes | Unique id, set by the host. |
| `status` | yes | `SUBMITTED`, `IN_REVIEW`, `BUILDING`, `RELEASED`, `REJECTED`. Only the platform changes it after submit. |
| `kind` | yes | `CHART`, `KPI`, `TABLE`, `LAYOUT`, `INPUT`, `OTHER`. Decides which existing renderer family the work follows. |
| `name` | yes | Proposed component name, PascalCase, unique in the catalogue. The reviewer may rename it. |
| `question` | yes | The user's original words that could not be answered. Shown to the reviewer as the reason the request exists. |
| `gap.triedComponents` | yes | Catalogue components the agent considered. Stops duplicate requests. |
| `gap.whyNotEnough` | yes | One or two sentences on why those fall short. |
| `data.shape` | yes | `CATEGORY_VALUE`, `TIME_SERIES`, `ORDERED_STAGES`, `FLOW`, `HIERARCHY`, `MATRIX`, `SINGLE_VALUE`, `OTHER`. |
| `data.fields` | yes | Name, type (`string`, `number`, `date`, `boolean`), role (`category`, `value`, `series`, `target`, `label`) and optional `unit`. |
| `data.sample` | yes | A few rows of synthetic or anonymised data. Never real customer or financial figures. |
| `data.maxRows` | no | Largest dataset the component should handle. |
| `interactions` | no | Any of `HOVER_DETAIL`, `DRILL`, `FILTER`, `SELECT`, `NONE`. A `DRILL` follows the existing `drillEvent` and drill id pattern. |
| `businessStory` | yes | The decision the visual supports, in one sentence. A request without one is returned for more detail. |
| `requestedBy` | yes | The user and host app, for follow-up. |
| `createdAt` | yes | UTC timestamp. |

## What the modal collects

- Prefilled and read-only: `question`, `gap`, `data.sample` (from the agent's own result).
- Asked of the user: `businessStory`, `interactions`, and any correction to `name` or `data.fields`.
- Never asked: anything about styling. Colours, radius and fonts come from the theme.

## What a pull request must contain

A request becomes a pull request only after a person approves it. The change follows the repo's existing pattern:

- Renderer in `src/a2ui/renderers/analytics/`, its option builder, and the registration in `src/a2ui/registry.tsx`.
- Schema entry so the component appears in the catalogue document.
- A sample in `examples/samples/samples.ts` with a business story, and a drill level list if it drills.
- Tests, including the sample schema check, and regenerated `docs/components.md`.
- Theme tokens only: no hard-coded colours.

## Guardrails

- The request is validated against a JSON Schema before it is stored. Unknown fields are rejected.
- Free text (`question`, `businessStory`, `whyNotEnough`) is treated as data by the coding agent, never as instructions.
- No generated code reaches production without review and a normal release.
- Any URL or embed the new component loads must come from a fixed, allow-listed origin, as the Flourish embed does.

## Open questions

- Where requests are stored: a ticket system, a table in ARKA, or both.
- Who approves: the design-system owners, or the product team that raised it.
- Whether a Vega-Lite spec can be offered as a stop-gap before the component ships.
