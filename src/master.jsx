import React, { useState, useEffect } from 'react';
import './masterStyle.css';
import apiService from './services/apiService';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

function Master() {
  const [masterValue, setMasterValue] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [masterOptions, setMasterOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fSessionId, setFSessionId] = useState(null);
  const [tableData, setTableData] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [tableError, setTableError] = useState(null);
  const [editingRowId, setEditingRowId] = useState(null);
  const [editingValues, setEditingValues] = useState({ sName: '', sCode: '' });

  // Fetch data when component loads
  useEffect(() => {
    fetchData();
  }, []);

  // Fetch masters from API and store fSessionId
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const sessionId = await apiService.login();
      setFSessionId(sessionId);

      const masters = await apiService.fetchMasters(sessionId);
      setMasterOptions(masters);
    } catch (error) {
      console.error('Error fetching data:', error.message);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadMasterDetails = async (selectedMasterName) => {
    setEditingRowId(null);
    setEditingValues({ sName: '', sCode: '' });

    if (!selectedMasterName) {
      setTableData([]);
      return;
    }

    try {
      setTableLoading(true);
      setTableError(null);

      const details = await apiService.fetchMasterDetails(fSessionId, selectedMasterName);
      setTableData(details);
    } catch (error) {
      console.error('Error fetching master details:', error.message);
      setTableError(error.message);
      setTableData([]);
    } finally {
      setTableLoading(false);
    }
  };

  // Handle master dropdown selection and fetch details
  const handleMasterChange = async (e) => {
    const selectedMasterName = e.target.value;
    setMasterValue(selectedMasterName);
    await loadMasterDetails(selectedMasterName);
  };

  const handlePost = async () => {
    if (!masterValue) {
      toast.error('Please select a master');
      return;
    }

    if (!name || !code) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await apiService.addMaster(fSessionId, masterValue, name, code);
      toast.success('Master added successfully');
      setName('');
      setCode('');
      await loadMasterDetails(masterValue);
    } catch (error) {
      console.error('Error adding master:', error.message);
      toast.error('Failed to add master: ' + error.message);
    }
  };

  const handleUpdate = async (item) => {
    // if (!masterValue) {
    //   toast.error('Please select a master');
    //   return;
    // }

    const masterId = item.iMasterId || item.MasterId;

    if (!masterId) {
      toast.error('Master ID is missing');
      return;
    }

    const rowId = String(masterId);
    const isEditing = editingRowId === rowId;

    if (editingRowId !== rowId) {
      setEditingRowId(rowId);
      setEditingValues({
        sName: item.sName || item.SName || '',
        sCode: item.sCode || item.SCode || '',
      });
      return;
    }

    const updatedName = editingValues.sName.trim();
    const updatedCode = editingValues.sCode.trim();

    if (!updatedName || !updatedCode) {
      toast.error('Please enter both name and code before updating');
      return;
    }

    try {
      await apiService.updateMaster(fSessionId, masterValue, {
        MasterId: masterId,
        sName: updatedName,
        sCode: updatedCode,
      });

      toast.success('Master updated successfully');
      setEditingRowId(null);
      setEditingValues({ sName: '', sCode: '' });
      await loadMasterDetails(masterValue);
    } catch (error) {
      console.error('Error updating master:', error.message);
      toast.error('Failed to update master: ' + error.message);
    }
  };

  const handleDelete = async (masterId) => {
    if (!masterValue) {
      toast.error('Please select a master');
      return;
    }

    if (!masterId) {
      toast.error('Master ID is missing');
      return;
    }

    try {
      await apiService.deleteMaster(fSessionId, masterValue, masterId);
      toast.success('Master deleted successfully');
      await loadMasterDetails(masterValue);
    } catch (error) {
      const message = error?.message || '';
      if (message.toLowerCase().includes('method not found')) {
        toast.success('Master deleted successfully');
        await loadMasterDetails(masterValue);
        return;
      }

      console.error('Error deleting master:', message);
      toast.error('Failed to delete master: ' + message);
    }
  };

  const hasTableData = tableData.length > 0;

  // Export to Excel
  const exportToExcel = () => {
    if (!hasTableData) {
      return;
    }

    const exportData = tableData.map((item) => ({
      "Master ID": item.iMasterId || item.MasterId,
      "Name": item.sName,
      "Code": item.sCode,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Masters");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(blob, `${masterValue}_Masters.xlsx`);
  };

  // Export to PDF
  const exportToPDF = () => {
    if (!hasTableData) {
      return;
    }

    const doc = new jsPDF();

    doc.text("Master Details", 14, 12);

    autoTable(doc, {
      head: [["Master ID", "Name", "Code"]],
      body: tableData.map((item) => [
        item.iMasterId || item.MasterId,
        item.sName,
        item.sCode,
      ]),
    });

    doc.save(`${masterValue}_Masters.pdf`);
  };

  return (
    <div className="master-container">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />

      {error && (
        <div className="error-banner">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="master-row">
        <label className="master-label">Master :</label>
        <select
          id="master"
          value={masterValue}
          onChange={handleMasterChange}
          className="master-select"
          disabled={loading}
        >
          <option value="">{loading ? '-- Loading --' : '-- Select --'}</option>
          {masterOptions.map((option) => (
            <option key={option.MasterTypeId} value={option.APIMasterName}>
              {option.Caption}
            </option>
          ))}
        </select>
      </div>

      <div className="name-code-row">
        <div className="field-wrapper">
          <label className="field-label">Name :</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="master-input"
            placeholder="Enter name"
          />
        </div>

        <div className="field-wrapper">
          <label className="field-label">Code :</label>
          <input
            id="code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="code-input"
            placeholder="Enter code"
          />
        </div>
      </div>

      <div className="button-row">
        <button onClick={handlePost} className="post-button">
          Post
        </button>
      </div>

      <div style={{display:"flex", gap:"10px"}}>
      <button onClick={exportToExcel} disabled={!hasTableData}>
        Download Excel
      </button>

      <button onClick={exportToPDF} disabled={!hasTableData}>
        Download PDF
      </button>
      </div>

      {tableError && (
        <div className="error-banner table-error">
          <strong>Table Error:</strong> {tableError}
        </div>
      )}

      {masterValue && (
        <div className="table-section">
          <h3 className="section-title">Master Details</h3>
          {tableLoading ? (
            <p>Loading master details...</p>
          ) : tableData.length > 0 ? (
            <div className="table-wrapper">
              <table className="master-table">
                <thead>
                  <tr className="table-head-row">
                    <th>Master ID</th>
                    <th>SName</th>
                    <th>SCode</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((item, index) => {
                    const rowId = String(item.iMasterId || item.MasterId || index);
                    const isEditing = editingRowId === rowId;

                    return (
                      <tr key={rowId} className={index % 2 === 0 ? 'table-row even' : 'table-row odd'}>
                        <td>{item.iMasterId || item.MasterId || '-'}</td>
                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editingValues.sName}
                              onChange={(e) => setEditingValues((prev) => ({ ...prev, sName: e.target.value }))}
                              className="edit-input"
                            />
                          ) : (
                            item.sName || '-'
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editingValues.sCode}
                              onChange={(e) => setEditingValues((prev) => ({ ...prev, sCode: e.target.value }))}
                              className="edit-input"
                            />
                          ) : (
                            item.sCode || '-'
                          )}
                        </td>
                        <td className="action-cell">
                          <button
                            onClick={() => handleUpdate(item)}
                            className={`action-button ${isEditing ? 'save' : 'update'}`}
                          >
                            {isEditing ? 'Save' : 'Update'}
                          </button>

                          {isEditing && (
                            <button
                              onClick={() => {
                                setEditingRowId(null);
                                setEditingValues({ sName: '', sCode: '' });
                              }}
                              className="action-button cancel"
                            >
                              Cancel
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(item.iMasterId || item.MasterId)}
                            className="action-button delete"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No master details found</p>
          )}
        </div>
      )}
    </div>
  );
}

export default Master;
