import React, { useEffect } from 'react'
import { useState } from 'react'
import apiService from './services/apiService';

const NewMaster = () => {
    const [name, setName] = useState('');
    const [code, setCode] = useState('');
    const [masterValue, setMasterValue] = useState('');
    const [tableData, setTableData] = useState([]);
    const [masterOptions, setMasterOptions] = useState([]);
    const [fSessionId, setFSessionId] = useState(null);
    const [error, setError] = useState(null);
    const [editingRowId, setEditingRowId] = useState(null);
    const [editingValues, setEditingValues] = useState({ sName: '', sCode: '' });
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const sessionId = await apiService.login();
            setFSessionId(sessionId);

            const masters = await apiService.fetchMasters(sessionId);
            console.log('Fetched masters:', masters);
            setMasterOptions(masters);
        } catch (error) {
            console.error('Error fetching data:', error.message);
            setError(error.message);
        }
    }

    const handleMasterChange = async (e) => {
        const selectedMasterName = e.target.value;
        setMasterValue(selectedMasterName);

        if (!selectedMasterName) {
            setTableData([]);
            return;
        }

        try {

            const details = await apiService.fetchMasterDetails(fSessionId, selectedMasterName);
            console.log('Fetched master details:', details);
            setTableData(details);
        } catch (error) {
            console.error('Error fetching master details:', error.message);
            setError(error.message);
            setTableData([]);
        }
    };

    const addMaster = async () => {
        if (!masterValue || !name || !code) {
            alert('Please fill in all fields.');
            return;
        }
        try {
            await apiService.addMaster(fSessionId, masterValue, name, code);
            alert('Master added successfully!');
            setName('');
            setCode('');
        } catch (error) {
            console.error('Error adding master:', error.message);
            alert('Error adding master: ' + error.message);
        }
    };

    const handleEdit = async (row) => {
        const masterId = row.iMasterId || row.MasterId;
        const rowId = String(masterId);
        if(editingRowId !== rowId) {
            setEditingRowId(rowId);
            setEditingValues({
                sName: row.sName || row.SName || '',
                sCode: row.sCode || row.SCode || '',
            });
            return;
        }

        const updatedName = editingValues.sName.trim();
        const updatedCode = editingValues.sCode.trim();

        if (!updatedName || !updatedCode) {
            alert('sName and sCode cannot be empty.');
            return;
        }

        try {
            await apiService.updateMaster(fSessionId, masterValue, {
                MasterId: masterId,
                sName: updatedName,
                sCode: updatedCode,
            });
            alert('Master updated successfully!');
            setEditingRowId(null);
            handleMasterChange({ target: { value: masterValue } });
        } catch (error) {
            console.error('Error updating master:', error.message);
            alert('Error updating master: ' + error.message);
        }   
    }

    const handleDelete = async (masterId) => {}

    return (
        <>
            <div style={{ margin: '20px' }}>
                <h1>New Master</h1>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <label htmlFor="master">Master:</label>
                    <select id="master" name="master" value={masterValue} onChange={handleMasterChange}>
                        <option value="">-- Select --</option>
                        {masterOptions.map((master) => (
                            <option key={master.masterTypeId} value={master.APIMasterName}>
                                {master.Caption}
                            </option>
                        ))}
                    </select>
                    <label htmlFor="name">sName:</label>
                    <input type="text" id="name" name="name" value={name} onChange={(e) => setName(e.target.value)} />
                    <label htmlFor="code">sCode:</label>
                    <input type="text" id="code" name="code" value={code} onChange={(e) => setCode(e.target.value)} />

                    <button onClick={addMaster}>Add Master</button>
                </div>
            </div>
            <div style={{ margin: '20px' }}>
                <h2>Master Details</h2>
                {tableData.length > 0 ? (
                    <table style={{ paddingRight: '10px', boxSizing: 'border-box', padding: '10px', height: '200px', width: '50%', overflowY: 'auto', display: 'block', border: '1px solid black' }}>
                        <thead>
                            <tr>
                                <th>Master ID</th>
                                <th>sName</th>
                                <th>sCode</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tableData.map((row) => {
                                const rowId = String(row.iMasterId || row.MasterId);
                                const isEditing = editingRowId === rowId;
                                 return (
                                <tr key={row.id}>
                                    <td>{row.iMasterId}</td>
                                    <td> 
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={editingValues.sName}
                                                onChange={(e) => setEditingValues({ ...editingValues, sName: e.target.value })}
                                            />
                                        ) : (
                                            row.sName
                                        )}
                                    </td>
                                    <td>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={editingValues.sCode}
                                                onChange={(e) => setEditingValues({ ...editingValues, sCode: e.target.value })}
                                            />
                                        ) : (
                                            row.sCode
                                        )}
                                    </td>
                                    <td>
                                        <button onClick={() => handleEdit(row)}>Edit</button>
                                        <button onClick={() => handleDelete(row.MasterId)}>Delete</button>
                                    </td>
                                </tr>
                                 );
                            })}
                        </tbody>
                    </table>
                ) : (
                    <p>No details available.</p>
                )}
            </div>
        </>
    )
}

export default NewMaster;
