# Converted to the prj-matrix-distributor pattern

## What changed

1. **Session acquisition** — `apiService.login()` (POST `/focus8API/Login` with hardcoded
   `su`/`su` credentials) is gone. `pages/MasterMaintenance.jsx` now calls
   `useGetGlobalValue()`, which asks the Focus8 host shell for the session via
   `Focus8WAPI.getGlobalValue(...)` (postMessage) — same as `useGetGlobalValue`
   in the reference project. `sessionId` becomes available automatically once
   the shell responds; no login round-trip.

2. **Base URL handling** — `services/masterService.js` builds its URL with
   `utility/baseapi.js`'s `getBaseUrl()` (dev = `/focus8API` proxy, prod =
   `${origin}/focus8API`) instead of a hardcoded string, matching the reference
   project's convention.

3. **Folder layout** — mirrors `prj-matrix-distributor`:
   - `hooks/useGetGlobalValue.js`
   - `services/masterService.js` (was `apiService.js`)
   - `pages/MasterMaintenance.jsx` (was `master.jsx`)
   - `utility/Fclient.js`, `utility/baseapi.js`, `utility/focusQueryExecuter.js`,
     `utility/queryLogger.js`, `utility/dateToInt.js`

4. **Currently read-only — no add/update/delete endpoint or query.** Per your
   instruction, writes have been removed entirely for now (no `/Masters/:name`
   calls, no raw SQL). The screen only:
   - Runs `loadMasterTypes(sessionId)` to populate the dropdown (shows
     `sCaption`, keeps `sModule`/`sMasterName` on each option):
     ```sql
     select cm.iMasterTypeId, sMasterName, sCaption, vm.sModule
     from cCore_MasterDef cm
     join v_MasterDef vm on cm.iMasterTypeId = vm.iMasterTypeId
     ```
   - Runs `loadMasterDetails(sessionId, masterType)` the moment a master is
     selected, using the previously-fetched `sModule`/`sMasterName`:
     ```sql
     select iMasterId, sName, sCode from m{sModule}_{sMasterName}
     ```
     e.g. `select iMasterId, sName, sCode from mCore_Account`.

   Name/Code inputs, Post, Update, Delete, and the edit-in-place row UI have
   all been removed from `MasterMaintenance.jsx`. Export to Excel/PDF is kept
   since that's read-only. When you're ready to add writes back, send the SQL
   (or confirm REST is fine) and I'll wire it in.

## How to drop this in

Copy the folders into your `my-react-app/src/`:

```
src/
  App.jsx
  main.jsx
  style.css
  hooks/useGetGlobalValue.js
  services/masterService.js
  pages/MasterMaintenance.jsx
  pages/masterStyle.css
  utility/Fclient.js
  utility/baseapi.js
  utility/focusQueryExecuter.js
  utility/queryLogger.js
  utility/dateToInt.js
```

Delete the old `master.jsx`, `apiService.js`, `NewMaster.jsx` (if unused), and
the old `masterStyle.css` at the root (now lives under `pages/`).

`vite.config.js` doesn't need to change — the `/focus8API` proxy target
already matches `baseapi.js`'s dev-mode base URL.
