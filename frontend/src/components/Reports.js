// frontend-project/src/components/Reports.js
import React, { useState } from 'react';
import axios from '../config/axios';

function Reports() {
  const [selectedMonth, setSelectedMonth] = useState('');
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateReport = async () => {
    if (!selectedMonth) {
      setError('Please select a month');
      return;
    }
    
    setLoading(true);
    setError('');
    setReportData([]);
    
    try {
      console.log(`Fetching report for month: ${selectedMonth}`);
      const response = await axios.get(`/api/monthly-report/${selectedMonth}`);
      console.log('Report response:', response.data);
      
      if (response.data && Array.isArray(response.data)) {
        setReportData(response.data);
        if (response.data.length === 0) {
          setError(`No payroll records found for ${selectedMonth}. Please add salary records for this month first.`);
        }
      } else {
        setReportData([]);
        setError('Invalid response from server');
      }
    } catch (error) {
      console.error('Error generating report:', error);
      if (error.response) {
        setError(`Server error: ${error.response.data?.error || error.response.statusText}`);
      } else if (error.request) {
        setError('Cannot connect to backend server. Please make sure it\'s running on port 5000');
      } else {
        setError('Error generating report: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const formatRWF = (amount) => {
    if (!amount) return '0 RWF';
    return new Intl.NumberFormat('rw-RW', { style: 'currency', currency: 'RWF' }).format(amount);
  };

  const printReport = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Payroll Report - ${selectedMonth}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            h1 { color: #333; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #4CAF50; color: white; padding: 12px; text-align: left; }
            td { padding: 10px; border-bottom: 1px solid #ddd; }
            tr:nth-child(even) { background-color: #f2f2f2; }
            .total { margin-top: 20px; font-size: 18px; font-weight: bold; text-align: right; }
            .footer { margin-top: 30px; text-align: center; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <h1>SmartPark EPMS - Payroll Report</h1>
          <h2>Month: ${selectedMonth}</h2>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Position</th>
                <th>Department</th>
                <th>Net Salary</th>
              </tr>
            </thead>
            <tbody>
              ${reportData.map((emp, index) => `
                <tr>
                  <td>${index + 1}</td>
                  <td>${emp.FirstName || ''}</td>
                  <td>${emp.LastName || ''}</td>
                  <td>${emp.Position || ''}</td>
                  <td>${emp.DepartementName || 'N/A'}</td>
                  <td>${formatRWF(emp.NetSalary)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="total">
            Total Employees: ${reportData.length}<br>
            Total Payout: ${formatRWF(reportData.reduce((sum, emp) => sum + (parseFloat(emp.NetSalary) || 0), 0))}
          </div>
          <div class="footer">
            Generated on ${new Date().toLocaleString()}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const totalNetSalary = reportData.reduce((sum, emp) => sum + (parseFloat(emp.NetSalary) || 0), 0);
  const totalEmployees = reportData.length;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="container mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Monthly Payroll Reports</h1>

          {/* Report Generation Form */}
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Month
                </label>
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => {
                    setSelectedMonth(e.target.value);
                    setError('');
                  }}
                  className="w-full border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={generateReport}
                disabled={loading || !selectedMonth}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {loading ? 'Generating...' : 'Generate Report'}
              </button>
              {reportData.length > 0 && (
                <button
                  onClick={printReport}
                  className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition"
                >
                  🖨️ Print Report
                </button>
              )}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className={`${error.includes('No payroll records') ? 'bg-yellow-100 border-yellow-400 text-yellow-700' : 'bg-red-100 border-red-400 text-red-700'} border px-4 py-3 rounded mb-6`}>
              <div className="flex items-center">
                <span className="text-xl mr-2">{error.includes('No payroll records') ? '⚠️' : '❌'}</span>
                <span>{error}</span>
              </div>
              {error.includes('No payroll records') && (
                <div className="mt-2 text-sm">
                  <p>To add salary records:</p>
                  <ol className="list-decimal list-inside ml-4 mt-1">
                    <li>Go to the <strong>Salary</strong> page</li>
                    <li>Click <strong>"Add Salary"</strong></li>
                    <li>Select an employee and enter salary details</li>
                    <li>Make sure the month is set to <strong>{selectedMonth}</strong></li>
                    <li>Save and then generate the report again</li>
                  </ol>
                </div>
              )}
            </div>
          )}

          {/* Report Results */}
          {reportData.length > 0 && (
            <>
              {/* Summary Cards */}
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm opacity-90">Total Employees</p>
                    <p className="text-3xl font-bold">{totalEmployees}</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-90">Total Net Salary Payout</p>
                    <p className="text-3xl font-bold">{formatRWF(totalNetSalary)}</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-90">Report Month</p>
                    <p className="text-3xl font-bold">{selectedMonth}</p>
                  </div>
                </div>
              </div>

              {/* Report Table */}
              <div className="overflow-x-auto" id="report-content">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-800 text-white">
                      <th className="p-3 text-left">#</th>
                      <th className="p-3 text-left">First Name</th>
                      <th className="p-3 text-left">Last Name</th>
                      <th className="p-3 text-left">Position</th>
                      <th className="p-3 text-left">Department</th>
                      <th className="p-3 text-left">Net Salary</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.map((emp, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                        <td className="p-3 border">{index + 1}</td>
                        <td className="p-3 border">{emp.FirstName || '-'}</td>
                        <td className="p-3 border">{emp.LastName || '-'}</td>
                        <td className="p-3 border">{emp.Position || '-'}</td>
                        <td className="p-3 border">{emp.DepartementName || 'N/A'}</td>
                        <td className="p-3 border font-semibold text-green-600">
                          {formatRWF(emp.NetSalary)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-200 font-bold">
                      <td colSpan="5" className="p-3 text-right">Total:</td>
                      <td className="p-3 text-green-600">{formatRWF(totalNetSalary)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          )}

          {/* No Data Message */}
          {!loading && !error && reportData.length === 0 && selectedMonth && (
            <div className="text-center py-12 text-gray-500">
              <div className="text-6xl mb-4">📊</div>
              <p className="text-lg">No payroll records found for {selectedMonth}</p>
              <p className="text-sm mt-2">Please add salary records for this month first.</p>
              <button
                onClick={() => window.location.href = '/salary'}
                className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Go to Salary Page
              </button>
            </div>
          )}

          {/* Initial State */}
          {!loading && !error && reportData.length === 0 && !selectedMonth && (
            <div className="text-center py-12 text-gray-500">
              <div className="text-6xl mb-4">📅</div>
              <p className="text-lg">Select a month and click "Generate Report"</p>
              <p className="text-sm mt-2">Choose a month from the date picker above</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reports;