# Diagnostics contract

The wizard identifies the line by phone number only (no one-time code), reads its state, may switch on two safe settings, and opens a case for an agent.

Every field below already exists on the personal area's `Line` schema, so the server reads the same data from the CRM and the billing system. Nothing new has to be pulled from the core systems. The only new piece is a small endpoint that returns this subset.

## Calls

| Wizard function (`src/api.mock.js`) | Server call | Exists in the personal-area contract |
| --- | --- | --- |
| `identify(number)` | `POST /wizard/lookup` { phone } → { lineId } | **New**: matches the phone number to a subscriber in the CRM |
| `diagnostics()` | `GET /wizard/lines/{lineId}/diagnostics` | **New**: a subset of `GET /area/account` |
| `fix(setting)` | `POST /wizard/lines/{lineId}/fix` { setting } → { ok, sms } | **New**: like `saveSetting`, limited to switching `dataIL` or `roaming` on. Sends an SMS to the line after the change |
| `openCase(record)` | `POST /contact` with the diagnosis attached | Yes: `sendContact`, plus a `diagnosis` field |
| `resolve(check)` | none | Demo only |

## GET /wizard/lines/{lineId}/diagnostics

Read only. No personal details in the answer: no name, ID number, address or payment data. The wizard shows only pass or fail, never usage figures.

```json
{
  "lineId": "L1",
  "status": "active",
  "portFailed": false,
  "has5G": true,
  "usage": {
    "data":   { "used": 6.2, "total": 40 },
    "abroad": { "used": 0.4, "total": 3 }
  },
  "settings": {
    "dataIL": true,
    "roaming": true,
    "simBlocked": false,
    "deviceBlocked": false
  }
}
```

| Field | Meaning | Source in the `Line` schema |
| --- | --- | --- |
| `status` | `active`, `waiting` (bought, not activated), `porting`, `disconnected` | `Line.status` |
| `portFailed` | Porting has a problem | `Line.portFailed` |
| `has5G` | The plan or an add-on includes 5G | `Line.planId` + `Line.addons` |
| `usage.data` | Data used and total in GB. `total: null` = unlimited | `Line.usage.data` |
| `usage.abroad` | Abroad pack used and total, `null` = no pack | `Line.usage.abroad` |
| `settings.dataIL` | Data in Israel is on | `LineSettings.dataIL` |
| `settings.roaming` | Roaming is on | `LineSettings.roaming` |
| `settings.simBlocked`, `settings.deviceBlocked` | SIM or device is blocked | `LineSettings.simBlocked`, `deviceBlocked` |

## Which checks run, by problem

| Problem the customer picks | Checks, in order |
| --- | --- |
| Signal, but no internet | line active → no block → data in Israel on → data left |
| "אין שירות" / SOS in Israel | line active → no block |
| No service abroad | line active → no block → roaming on → abroad pack |
| No 5G | line active → plan includes 5G |
| eSIM installed | line exists (active or waiting) → no block. Active lines skip activation |

The first failing check is the finding. The rules live in `src/diagnosis.js` and are tested in `tests/diagnosis.test.js`.

## Security: identification without a code

The customer is identified by phone number only. Anyone who types someone else's number reaches that line, so the server must enforce these limits, not the browser:

- **Lookup** answers only "found" with an opaque `lineId` that expires after a few minutes. It never returns a name or account details.
- **Diagnostics** returns pass or fail fields only. Usage figures are not shown on screen.
- **Fix** accepts only `dataIL` or `roaming`, and only switching them on. Free and reversible. Anything that costs money or touches a block (unblock SIM or device, buy data, wefly pack, 5G upgrade) is refused and goes to an agent or to the personal area, which has its own verified sign-in.
- **SMS to the line after every fix.** The server sends it, not the browser, to the number of the line that changed. Text: "הגלישה בארץ הודלקה דרך אשף הבדיקות באתר wecom. לא אתם? התקשרו למוקד." (and the same for roaming). Why: with no code, the person at the screen may not own the line. The SMS tells the real owner what changed and how to undo it, deters changes to other people's lines, and leaves a record for the agent if the customer calls. It reports a change after it happens, it does not prevent it, so it is enough only for free, reversible fixes.
- **Rate limits** per phone number and per IP on all three calls, plus bot protection on lookup.
- **Audit log** of each lookup, check and fix, without personal details.

## Not covered yet

- Live network state: whether the phone is registered on the network, or has an active data session. That is not in the CRM or the billing system, and probably sits with the host network.
