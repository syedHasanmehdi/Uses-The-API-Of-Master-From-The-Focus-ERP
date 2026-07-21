const focusApiBaseUrl = process.env.FOCUS_API_BASE_URL || 'http://localhost/focus8API';
const executeQueryUrl = `${focusApiBaseUrl}/utility/executesqlquery`;

export async function runFocusQuery(sessionId, query) {
  // Send the SQL query to Focus API with the user's Focus session ID.
  const response = await fetch(executeQueryUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      fSessionId: sessionId,
    },
    body: JSON.stringify({
      data: [
        {
          Query: query,
        },
      ],
    }),
  });

  const result = await response.json();

  // Focus returns this message when the query was successful but found no rows.
  if (result.message === 'No Records Found') {
    const records = [];

    return records;
  }

  const queryWasSuccessful = response.ok && result.result === 1;
  if (!queryWasSuccessful) {
    const error = new Error(result.message || 'Focus could not load the requested data.');
    const sessionIsInvalid = result.message === 'Not a valid session';

    error.status = sessionIsInvalid ? 401 : 502;
    throw error;
  }

  // Focus returns query rows inside: result.data[0].Table
  const firstDataItem = result.data?.[0];
  const records = firstDataItem?.Table || [];

  return records;
}
