import { findMasterDetails, findMasterTypes } from '../repositories/focus-master.repository.js';

function getSessionId(request, response) {
  const sessionId = request.get('fSessionId');

  if (!sessionId) {
    response.status(401).json({ message: 'Focus session is required.' });
    return null;
  }

  return sessionId;
}

export async function getMasterTypes(request, response) {
  const sessionId = getSessionId(request, response);
  if (!sessionId) {
    return;
  }

  try {
    const masterTypes = await findMasterTypes(sessionId);
    const responseBody = { data: masterTypes };

    response.status(200).json(responseBody);
  } catch (error) {
    console.error('Failed to load Focus master types:', error);
    const statusCode = error.status || 500;
    const responseBody = {
      message: error.message || 'Unable to load master types.',
    };

    response.status(statusCode).json(responseBody);
  }
}

export async function getMasterDetails(request, response) {
  const sessionId = getSessionId(request, response);
  if (!sessionId) {
    return;
  }

  const masterTypeId = Number(request.params.masterTypeId);
  const isValidMasterTypeId = Number.isInteger(masterTypeId) && masterTypeId > 0;

  if (!isValidMasterTypeId) {
    const responseBody = { message: 'masterTypeId must be a positive integer.' };
    response.status(400).json(responseBody);
    return;
  }

  try {
    const masterDetails = await findMasterDetails(sessionId, masterTypeId);

    if (!masterDetails) {
      const responseBody = { message: 'Master type was not found.' };
      response.status(404).json(responseBody);
      return;
    }

    const responseBody = { data: masterDetails };
    response.status(200).json(responseBody);
  } catch (error) {
    console.error('Failed to load Focus master details:', error);
    const statusCode = error.status || 500;
    const responseBody = {
      message: error.message || 'Unable to load master details.',
    };

    response.status(statusCode).json(responseBody);
  }
}
