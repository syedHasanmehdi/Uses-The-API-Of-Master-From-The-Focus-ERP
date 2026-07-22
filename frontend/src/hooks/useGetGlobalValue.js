import { useEffect, useState } from 'react';
import Focus8WAPI from '../utility/Fclient';

export function useGetGlobalValue() {
  const [sessionId, setSessionId] = useState(null);

  useEffect(() => {
    window.globalResponse = (res) => {
      setSessionId(res.data.SessionId);
    };

    Focus8WAPI.getGlobalValue('globalResponse', '*', Date.now());

    return () => delete window.globalResponse;
  }, []);

  return { sessionId };
}
