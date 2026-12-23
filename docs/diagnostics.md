# Diagnostics contract

The wizard needs one read-only call on the signed-in customer's line, plus the sign-in and case calls that already exist in the personal-area API contract.

Every field below already exists on the personal area's `Line` schema, so the server reads the same data from the CRM and the billing system. Nothing new has to be pulled from the core systems. The only new piece is a small endpoint that returns this subset.

## Calls

| Wizard function (`src/api.mock.js`) | Server call | Exists in the personal-area contract |
| --- | --- | --- |
| `sendCode(number, via)` | `POST /session/start` (SMS, or email when there is no signal) | Yes: `startLogin`, email code per spec 5.1 |
| `checkCode(code)` | `POST /session` | Yes: `finishLogin` |
| `diagnostics()` | `GET /area/lines/{lineId}/diagnostics` | **New**: a subset of `GET /area/account` |
| `openCase(record)` | `POST /contact` with the diagnosis attached | Yes: `sendContact`, plus a `diagnosis` field |
| `resolve(check)` | none | Demo only |

## GET /area/lines/{lineId}/diagnostics

Read only. Signed-in customer, own lines only. No personal details in the answer: no name, ID number, address or payment data.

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

## Not covered yet

- Live network state: whether the phone is registered on the network, or has an active data session. That is not in the CRM or the billing system, and probably sits with the host network.
- Rate limits and audit log. These belong on the server: a limit per phone number and per IP, and a log of each check with no personal details.
