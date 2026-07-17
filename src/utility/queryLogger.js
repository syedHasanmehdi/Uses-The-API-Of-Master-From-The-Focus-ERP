const LOG_PREFIX = '[Focus SQL]';

const getTimestamp = () => new Date().toISOString();

const getQueryTitle = (eventName, requestId, queryName, suffix = '') =>
  `${LOG_PREFIX} ${eventName} ${requestId}${queryName ? ` - ${queryName}` : ''}${suffix}`;

export const logQueryRequest = ({ requestId, queryName, url, query }) => {
  console.groupCollapsed(getQueryTitle('Request', requestId, queryName));
  console.log('Time:', getTimestamp());
  console.log('Query Name:', queryName || 'Unnamed query');
  console.log('API URL:', url);
  console.log('Query:\n', query);
  console.groupEnd();
};

export const logQueryResponse = ({
  requestId,
  queryName,
  url,
  query,
  response,
  result,
  durationMs,
}) => {
  console.groupCollapsed(
    getQueryTitle('Response', requestId, queryName, ` (${durationMs.toFixed(0)} ms)`)
  );
  console.log('Time:', getTimestamp());
  console.log('Query Name:', queryName || 'Unnamed query');
  console.log('API URL:', url);
  console.log('HTTP Status:', `${response.status} ${response.statusText}`.trim());
  console.log('Query:\n', query);
  console.log('Response:', result);
  console.groupEnd();
};

export const logQueryError = ({
  requestId,
  queryName,
  url,
  query,
  error,
  durationMs,
}) => {
  console.groupCollapsed(
    getQueryTitle('Error', requestId, queryName, ` (${durationMs.toFixed(0)} ms)`)
  );
  console.log('Time:', getTimestamp());
  console.log('Query Name:', queryName || 'Unnamed query');
  console.log('API URL:', url);
  console.log('Query:\n', query);
  console.error('Error:', error);
  console.groupEnd();
};
