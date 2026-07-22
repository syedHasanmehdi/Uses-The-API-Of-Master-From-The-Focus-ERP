import { findMasterDetails, findMasterTypes } from '../repositories/master.repository.js';

export async function getMasterTypes(req, res) {
  try {
    const data = await findMasterTypes();
    res.json({ data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export async function getMasterDetails(req, res) {
  try {
    const data = await findMasterDetails(Number(req.params.masterTypeId));
    res.json({ data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}
