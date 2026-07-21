import { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './masterStyle.css';
import { useGetGlobalValue } from '../hooks/useGetGlobalValue';
import { loadMasterDetails, loadMasterTypes, addMasterRecord } from '../services/masterService';

function MasterMaintenance() {
  // Session now comes directly from the Focus8 shell via postMessage,
  // instead of calling apiService.login() with hardcoded credentials.
  const { sessionId, isLoading: sessionLoading } = useGetGlobalValue();

  const [masterTypeId, setMasterTypeId] = useState('');
  const [selectedMasterType, setSelectedMasterType] = useState(null);
  const [masterOptions, setMasterOptions] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tableData, setTableData] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [tableError, setTableError] = useState(null);

  const [sName, setSName] = useState('');
  const [sCode, setSCode] = useState('');
  const [postLoading, setPostLoading] = useState(false);


  // Fetch the master type list (cCore_MasterDef / v_MasterDef) as soon as a session is available
  useEffect(() => {
    if (!sessionId) {
      return;
    }

    let isMounted = true;

    const fetchMasterTypeOptions = async () => {
      try {
        setOptionsLoading(true);
        setError(null);

        const options = await loadMasterTypes(sessionId);

        if (isMounted) {
          setMasterOptions(options);
        }
      } catch (err) {
        console.error('Error fetching master types:', err.message);
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setOptionsLoading(false);
        }
      }
    };

    fetchMasterTypeOptions();

    return () => {
      isMounted = false;
    };
  }, [sessionId]);

  const fetchTableData = async (masterType) => {
    if (!masterType) {
      setTableData([]);
      return;
    }

    try {
      setTableLoading(true);
      setTableError(null);

      const details = await loadMasterDetails(sessionId, masterType.iMasterTypeId);
      setTableData(details);
    } catch (err) {
      console.error('Error fetching master details:', err.message);
      setTableError(err.message);
      setTableData([]);
    } finally {
      setTableLoading(false);
    }
  };

  const handleMasterChange = async (e) => {
    const selectedId = e.target.value;
    setMasterTypeId(selectedId);

    const matchedOption = masterOptions.find(
      (option) => String(option.value) === String(selectedId)
    );
    const masterType = matchedOption?.masterType ?? null;

    setSelectedMasterType(masterType);
    await fetchTableData(masterType);
  };

  const handlePost = async () => {
    if (!sessionId) {
      toast.error('Session ID is not available');
      return;
    }
    if (!selectedMasterType) {
      toast.warning('Please select a master first');
      return;
    }
    if (!sName.trim() || !sCode.trim()) {
      toast.warning('Please fill in both Name and Code');
      return;
    }

    try {
      setPostLoading(true);
      await addMasterRecord(sessionId, selectedMasterType, sName, sCode);
      toast.success('Record posted successfully');
      setSName('');
      setSCode('');
      await fetchTableData(selectedMasterType);
    } catch (err) {
      console.error('Error posting record:', err.message);
      toast.error(`Failed to post record: ${err.message}`);
    } finally {
      setPostLoading(false);
    }
  };


  const hasTableData = tableData.length > 0;
  const isMasterListLoading = sessionLoading || optionsLoading;
  const exportFileBaseName = selectedMasterType?.sMasterName || 'Master';

  const exportToExcel = () => {
    if (!hasTableData) {
      return;
    }

    const exportData = tableData.map((item) => ({
      'Master ID': item.iMasterId || item.MasterId,
      Name: item.sName,
      Code: item.sCode,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Masters');

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });

    const blob = new Blob([excelBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    saveAs(blob, `${exportFileBaseName}_Masters.xlsx`);
  };

  const exportToPDF = () => {
    if (!hasTableData) {
      return;
    }

    const doc = new jsPDF();

    doc.text('Master Details', 14, 12);

    autoTable(doc, {
      head: [['Master ID', 'Name', 'Code']],
      body: tableData.map((item) => [
        item.iMasterId || item.MasterId,
        item.sName,
        item.sCode,
      ]),
    });

    doc.save(`${exportFileBaseName}_Masters.pdf`);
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
          value={masterTypeId}
          onChange={handleMasterChange}
          className="master-select"
          disabled={isMasterListLoading}
        >
          <option value="">
            {sessionLoading ? '-- Loading session --' : optionsLoading ? '-- Loading --' : '-- Select --'}
          </option>
          {masterOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="name-code-row">
        <div className="field-wrapper">
          <label className="field-label">Name :</label>
          <input
            type="text"
            className="master-input"
            value={sName}
            onChange={(e) => setSName(e.target.value)}
            placeholder="Enter Name"
            disabled={postLoading}
          />
        </div>
        <div className="field-wrapper">
          <label className="field-label">Code :</label>
          <input
            type="text"
            className="code-input"
            value={sCode}
            onChange={(e) => setSCode(e.target.value)}
            placeholder="Enter Code"
            disabled={postLoading}
          />
        </div>
      </div>

      <div className="button-row" style={{ marginBottom: '20px', textAlign: 'right' }}>
        <button
          className="post-button"
          onClick={handlePost}
          disabled={postLoading || !selectedMasterType}
        >
          {postLoading ? 'Posting...' : 'Post'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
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

      {selectedMasterType && (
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
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((item, index) => {
                    const rowId = String(item.iMasterId || item.MasterId || index);

                    return (
                      <tr key={rowId} className={index % 2 === 0 ? 'table-row even' : 'table-row odd'}>
                        <td>{item.iMasterId || item.MasterId || '-'}</td>
                        <td>{item.sName || '-'}</td>
                        <td>{item.sCode || '-'}</td>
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

export default MasterMaintenance;
