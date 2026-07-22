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
  const { sessionId } = useGetGlobalValue();

  const [masterOptions, setMasterOptions] = useState([]);
  const [selectedMasterType, setSelectedMasterType] = useState(null);
  const [tableData, setTableData] = useState([]);
  const [sName, setSName] = useState('');
  const [sCode, setSCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadMasterTypes()
      .then(setMasterOptions)
      .catch((err) => setError(err.message));
  }, []);

  const loadTable = async (masterType) => {
    if (!masterType) {
      setTableData([]);
      return;
    }

    setLoading(true);
    try {
      setTableData(await loadMasterDetails(masterType.iMasterTypeId));
    } catch (err) {
      setError(err.message);
      setTableData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMasterChange = (event) => {
    const option = masterOptions.find((item) => String(item.value) === event.target.value);
    const masterType = option?.masterType ?? null;

    setSelectedMasterType(masterType);
    loadTable(masterType);
  };

  const handlePost = async () => {
    setLoading(true);
    try {
      await addMasterRecord(sessionId, selectedMasterType, sName, sCode);
      toast.success('Record posted successfully');
      setSName('');
      setSCode('');
      await loadTable(selectedMasterType);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportRows = tableData.map((item) => [item.iMasterId, item.sName, item.sCode]);
  const exportFileName = `${selectedMasterType?.sMasterName || 'Master'}_Masters`;

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      tableData.map((item) => ({
        'Master ID': item.iMasterId,
        Name: item.sName,
        Code: item.sCode,
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Masters');
    saveAs(
      new Blob([XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })]),
      `${exportFileName}.xlsx`
    );
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text('Master Details', 14, 12);
    autoTable(doc, {
      head: [['Master ID', 'Name', 'Code']],
      body: exportRows,
    });
    doc.save(`${exportFileName}.pdf`);
  };

  return (
    <div className="master-container">
      <ToastContainer position="top-right" autoClose={3000} />

      {error && (
        <div className="error-banner">
          <strong>Error:</strong> {error}
        </div>
      )}

      <div className="master-row">
        <label className="master-label">Master :</label>
        <select onChange={handleMasterChange} className="master-select" defaultValue="">
          <option value="">-- Select --</option>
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
          />
        </div>
      </div>

      <div className="button-row" style={{ marginBottom: '20px', textAlign: 'right' }}>
        <button className="post-button" onClick={handlePost} disabled={loading}>
          {loading ? 'Posting...' : 'Post'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button onClick={exportToExcel} disabled={!tableData.length}>
          Download Excel
        </button>
        <button onClick={exportToPDF} disabled={!tableData.length}>
          Download PDF
        </button>
      </div>

      {selectedMasterType && (
        <div className="table-section">
          <h3 className="section-title">Master Details</h3>
          {loading ? (
            <p>Loading...</p>
          ) : tableData.length > 0 ? (
            <div className="table-wrapper">
              <table className="master-table">
                <thead>
                  <tr className="table-head-row">
                    <th>Master ID</th>
                    <th>Name</th>
                    <th>Code</th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((item) => (
                    <tr key={item.iMasterId} className="table-row">
                      <td>{item.iMasterId}</td>
                      <td>{item.sName}</td>
                      <td>{item.sCode}</td>
                    </tr>
                  ))}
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
