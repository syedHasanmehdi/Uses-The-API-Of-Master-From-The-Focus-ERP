import { getBaseUrl } from "./baseapi";
import {
    logQueryError,
    logQueryRequest,
    logQueryResponse,
} from "./queryLogger";

let queryRequestSequence = 0;

export const focusQueryExecuter = async (sessionId, query, queryName = '') => {
    if (!sessionId) {
        throw new Error("Session ID is required");
    }
    if (!query) {
        throw new Error("Query is required");
    }
    const url = `${getBaseUrl()}/utility/executesqlquery`;
    const requestId = ++queryRequestSequence;
    const startedAt = performance.now();

    logQueryRequest({ requestId, queryName, url, query });

    try {
        const response = await fetch(
            url,
            {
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
            }
        );

        const result = await response.json();

        logQueryResponse({
            requestId,
            queryName,
            url,
            query,
            response,
            result,
            durationMs: performance.now() - startedAt,
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        if (result.result !== 1) {
            throw new Error(result.message || 'Focus query execution failed');
        }

        const table = result?.data?.[0]?.Table;

        if (!Array.isArray(table) || table.length === 0) {
            return [];
        }

        return table;
    } catch (error) {
        logQueryError({
            requestId,
            queryName,
            url,
            query,
            error,
            durationMs: performance.now() - startedAt,
        });
        throw error;
    }
}
