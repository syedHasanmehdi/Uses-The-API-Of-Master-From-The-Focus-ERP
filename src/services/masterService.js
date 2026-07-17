import { focusQueryExecuter } from '../utility/focusQueryExecuter';
import { getBaseUrl } from '../utility/baseapi';
import { MASTER_TYPES_QUERY, buildMasterDetailsQuery } from './queries';

// Populates the "Master" dropdown. sCaption is the frontend label; each
// option also carries sModule + sMasterName so we can build the details
// query once a master is selected.
export const loadMasterTypes = async (sessionId) => {
  const masterTypes = await focusQueryExecuter(sessionId, MASTER_TYPES_QUERY, 'Master Types');
  console.log("masterTypes", masterTypes);
  return masterTypes.map((masterType) => ({
    value: masterType.iMasterTypeId,
    label: masterType.sCaption,
    masterType,
  }));
};

// Loads iMasterId/sName/sCode for the selected master's table:
// select iMasterId, sName, sCode from m{sModule}_{sMasterName}
export const loadMasterDetails = async (sessionId, masterType) => {
  const query = buildMasterDetailsQuery(masterType.sModule, masterType.sMasterName);

  return focusQueryExecuter(sessionId, query, `Master Details - ${masterType.sCaption}`);
};

// Inserts a new record into the selected master's table via the standard Focus Master API:
// POST /focus8API/Masters/{sModule}__{sMasterName}/
export const addMasterRecord = async (sessionId, masterType, sName, sCode) => {
  const masterName = `${masterType.sModule}__${masterType.sMasterName}`;
  const url = `${getBaseUrl()}/Masters/${masterName}/`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'fSessionId': sessionId,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      data: [{
        sName: sName,
        sCode: sCode,
      }],
    }),
  });

  const result = await response.json();
  if (result && result.result === -1) {
    throw new Error(result.message || 'API error');
  }

  return result;
};

