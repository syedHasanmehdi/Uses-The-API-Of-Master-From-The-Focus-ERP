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
  const data = await response.json();
    return data.data[0].fSessionId;
};

const fetchMasters = async (fSessionId) => {
  const response = await fetch(`${API_BASE_URL}/List/Masters`, {
    method: 'GET',
    headers: {
      'fSessionId': fSessionId,
      'Content-Type': 'application/json',
    },
  });
  const data = await response.json();
    return data.data;
}

