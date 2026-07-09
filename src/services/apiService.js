const API_BASE_URL = '/focus8API';

const login = async () => {
  const response = await fetch(`${API_BASE_URL}/Login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      data: [{
        CompanyCode: '0B0',
        Password: 'su',
        UserName: 'su',
      }],
    }),
  });

  const result = await response.json();
  return result.data[0].fSessionId;
};

const fetchMasters = async (fSessionId) => {
  const response = await fetch(`${API_BASE_URL}/List/Masters`, {
    method: 'GET',
    headers: {
      'fSessionId': fSessionId,
      'Content-Type': 'application/json',
    },
  });

  const result = await response.json();
  return result.data;
};

const fetchMasterDetails = async (fSessionId, masterName) => {
  const response = await fetch(`${API_BASE_URL}/List/Masters/${masterName}`, {
    method: 'GET',
    headers: {
      'fSessionId': fSessionId,
      'Content-Type': 'application/json',
    },
  });

  const result = await response.json();
  return result.data;
};

const addMaster = async (fSessionId, masterName, sName, sCode) => {
  const response = await fetch(`${API_BASE_URL}/Masters/${masterName}/`, {
    method: 'POST',
    headers: {
      'fSessionId': fSessionId,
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

const updateMaster = async (fSessionId, masterName, masterData) => {
  const response = await fetch(`${API_BASE_URL}/Masters/${masterName}`, {
    method: 'POST',
    headers: {
      'fSessionId': fSessionId,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      data: [{
        sName: masterData.sName,
        sCode: masterData.sCode,
        MasterId: masterData.MasterId,
      }],
    }),
  });

  const result = await response.json();
  if (result && result.result === -1) {
    throw new Error(result.message || 'API error');
  }

  return result;
};

const deleteMaster = async (fSessionId, masterName, masterId) => {
  const response = await fetch(`${API_BASE_URL}/Masters/${masterName}/${masterId}`, {
    method: 'DELETE',
    headers: {
      'fSessionId': fSessionId,
      'Content-Type': 'application/json',
    },
  });

  const result = await response.json().catch(() => ({}));
  const isDeleteSuccess = result?.data?.some((item) => item?.Deleted === true);
  const isMethodNotFoundMessage =
    typeof result?.message === 'string' &&
    result.message.toLowerCase().includes('method not found');

  if (result && result.result === -1 && !isDeleteSuccess && !isMethodNotFoundMessage) {
    throw new Error(result.message || 'API error');
  }

  return result;
};

export default {
  login,
  fetchMasters,
  fetchMasterDetails,
  addMaster,
  updateMaster,
  deleteMaster,
};