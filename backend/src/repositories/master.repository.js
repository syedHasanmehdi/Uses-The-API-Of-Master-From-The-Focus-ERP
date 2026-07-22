import { getPool } from '../config/dbconfig.js';

export async function findMasterTypes() {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT cm.iMasterTypeId, cm.sMasterName, vm.sCaption, vm.sModule
    FROM cCore_MasterDef cm
    JOIN v_MasterDef vm ON cm.iMasterTypeId = vm.iMasterTypeId
  `);

  return result.recordset;
}

export async function findMasterDetails(masterTypeId) {
  const pool = await getPool();

  const masterResult = await pool
    .request()
    .input('masterTypeId', masterTypeId)
    .query(`
      SELECT TOP 1 vm.sModule, cm.sMasterName
      FROM cCore_MasterDef cm
      JOIN v_MasterDef vm ON cm.iMasterTypeId = vm.iMasterTypeId
      WHERE cm.iMasterTypeId = @masterTypeId
    `);

  const master = masterResult.recordset[0];
  if (!master) {
    return [];
  }

  const tableName = `m${master.sModule}_${master.sMasterName}`;
  const detailsResult = await pool.request().query(`
    SELECT iMasterId, sName, sCode
    FROM ${tableName}
  `);

  return detailsResult.recordset;
}
