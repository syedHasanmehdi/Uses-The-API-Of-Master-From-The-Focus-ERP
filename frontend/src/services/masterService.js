const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api';

async function fetchFromApi(path) {
  const response = await fetch(`${apiBaseUrl}${path}`);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Request failed');
  }

  return result.data;
}

export async function loadMasterTypes() {
  const masterTypes = await fetchFromApi('/masters');

  return masterTypes.map((item) => ({
    value: item.iMasterTypeId,
    label: item.sCaption,
    masterType: item,
  }));
}

export async function loadMasterDetails(masterTypeId) {
  return fetchFromApi(`/masters/${masterTypeId}/details`);
}

export async function addMasterRecord(sessionId, masterType, sName, sCode) {
  const masterName = `${masterType.sModule}__${masterType.sMasterName}`;
  const baseUrl =
    import.meta.env.MODE === 'production'
      ? `${window.location.protocol}//${window.location.host}/focus8API`
      : '/focus8API';

  const response = await fetch(`${baseUrl}/Masters/${masterName}/`, {
    method: 'POST',
    headers: {
      fSessionId: sessionId,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ data: [{ sName, sCode }] }),
  });

  const result = await response.json();

  if (result?.result === -1) {
    throw new Error(result.message || 'Failed to add record');
  }

  return result;
}
