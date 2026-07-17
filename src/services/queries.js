export const MASTER_TYPES_QUERY = `
select cm.iMasterTypeId, sMasterName, sCaption, vm.sModule
from cCore_MasterDef cm
join v_MasterDef vm on cm.iMasterTypeId = vm.iMasterTypeId
`;

export const buildMasterDetailsQuery = (sModule, sMasterName) => {
  return `select iMasterId, sName, sCode from m${sModule}_${sMasterName}`;
};
