import { runFocusQuery } from '../config/focus-api.js';

const MASTER_TYPES_QUERY = `
  SELECT cm.iMasterTypeId, sMasterName, sCaption, vm.sModule
  FROM cCore_MasterDef cm
  JOIN v_MasterDef vm ON cm.iMasterTypeId = vm.iMasterTypeId
`;

// Gets the list used in the frontend Master dropdown.
export async function findMasterTypes(sessionId) {
  const masterTypes = await runFocusQuery(sessionId, MASTER_TYPES_QUERY);

  return masterTypes;
}

// Gets the records for one master selected by the user.
export async function findMasterDetails(sessionId, masterTypeId) {
  // Step 1: Load Focus master information to identify the selected master.
  const masterTypes = await findMasterTypes(sessionId);
  const selectedMaster = masterTypes.find(
    (item) => Number(item.iMasterTypeId) === masterTypeId
  );

  if (!selectedMaster) {
    return null;
  }

  // Step 2: Focus stores masters in tables such as mCore_Product.
  const moduleName = String(selectedMaster.sModule);
  const masterName = String(selectedMaster.sMasterName);
  const onlyLettersAndNumbers = /^[A-Za-z0-9]+$/;
  const tableNameIsSafe = onlyLettersAndNumbers.test(moduleName)
    && onlyLettersAndNumbers.test(masterName);

  if (!tableNameIsSafe) {
    throw new Error('Focus master table name contains unsupported characters.');
  }

  const focusTableName = `m${moduleName}_${masterName}`;

  // Step 3: Read the standard ID, Name, and Code fields from that table.
  const query = `
    SELECT iMasterId, sName, sCode
    FROM ${focusTableName}
  `;
  const masterDetails = await runFocusQuery(sessionId, query);

  return masterDetails;
}
