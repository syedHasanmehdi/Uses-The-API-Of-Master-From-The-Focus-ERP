import { getBaseUrl } from '../utility/baseapi';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api';

async function getApiData(path, sessionId) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { fSessionId: sessionId },
  });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || `HTTP error! status: ${response.status}`);
  }

  return result.data;
}

export const loadMasterTypes = async (sessionId) => {
  const masterTypes = await getApiData('/masters', sessionId);
  return masterTypes.map((masterType) => ({
    value: masterType.iMasterTypeId,
    label: masterType.sCaption,
    masterType,
  }));
};

export const loadMasterDetails = async (sessionId, masterTypeId) => {
  return getApiData(
    `/masters/${encodeURIComponent(masterTypeId)}/details`,
    sessionId
  );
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

