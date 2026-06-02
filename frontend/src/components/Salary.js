// frontend-project/src/components/Salary.js
import React, { useState, useEffect } from 'react';
import axios from '../config/axios';

function Salary() {
  const [salaries, setSalaries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    employeeNumber: '',
    GrossSalary: '',
    TotalDeduction: '',
    NetSalary: '',
    month: ''
  });

  useEffect(() => {
    fetchSalaries();
    fetchEmployees();
  }, []);

  const fetchSalaries = async () => {
    try {
      const response = await axios.get('/api/salaries');
      setSalaries(response.data);
    } catch (error) {
      console.error('Error fetching salaries:', error);
      alert('Error fetching salaries: ' + (error.response?.data?.error || error.message));
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('/api/employees');
      console.log('Employees loaded:', response.data);
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
      alert('Error fetching employees: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Auto-calculate Net Salary when GrossSalary or TotalDeduction changes
    if (name === 'GrossSalary' || name === 'TotalDeduction') {
      const gross = name === 'GrossSalary' ? parseFloat(value) : parseFloat(formData.GrossSalary);
      const deduction = name === 'TotalDeduction' ? parseFloat(value) : parseFloat(formData.TotalDeduction);
      if (!isNaN(gross) && !isNaN(deduction)) {
        const net = gross - deduction;
        setFormData(prev => ({ ...prev, NetSalary: net.toString() }));
      }
    }
  };

  // Auto-fill salary based on selected employee's department
  const handleEmployeeSelect = async (e) => {
    const employeeNumber = e.target.value;
    setFormData({ ...formData, employeeNumber });
    
    if (employeeNumber) {
      try {
        // Fetch employee details including department salary
        const response = await axios.get(`/api/employees`);
        const employee = response.data.find(emp => emp.employeeNumber === employeeNumber);
        
        if (employee && employee.DepartementCode) {
          // Fetch department details to get salary amounts
          const deptResponse = await axios.get('/api/departments');
          const department = deptResponse.data.find(dept => dept.DepartementCode === employee.DepartementCode);
          
          if (department) {
            const gross = department.GrossSalary;
            const deduction = department.TotalDeduction;
            const net = gross - deduction;
            
            setFormData(prev => ({
              ...prev,
              GrossSalary: gross.toString(),
              TotalDeduction: deduction.toString(),
              NetSalary: net.toString()
            }));
          }
        }
      } catch (error) {
        console.error('Error fetching employee details:', error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Validate employee exists
    if (!formData.employeeNumber) {
      alert('Please select an employee');
      setLoading(false);
      return;
    }
    
    // Validate required fields
    if (!formData.GrossSalary || !formData.TotalDeduction || !formData.NetSalary || !formData.month) {
      alert('Please fill in all required fields');
      setLoading(false);
      return;
    }
    
    try {
      if (editingId) {
        await axios.put(`/api/salaries/${editingId}`, {
          GrossSalary: formData.GrossSalary,
          TotalDeduction: formData.TotalDeduction,
          NetSalary: formData.NetSalary,
          month: formData.month
        });
        alert('Salary updated successfully!');
      } else {
        await axios.post('/api/salaries', {
          employeeNumber: formData.employeeNumber,
          GrossSalary: formData.GrossSalary,
          TotalDeduction: formData.TotalDeduction,
          NetSalary: formData.NetSalary,
          month: formData.month
        });
        alert('Salary added successfully!');
      }
      
      // Reset form
      setShowForm(false);
      setEditingId(null);
      setFormData({
        employeeNumber: '',
        GrossSalary: '',
        TotalDeduction: '',
        NetSalary: '',
        month: ''
      });
      
      // Refresh data
      fetchSalaries();
      fetchEmployees();
      
    } catch (error) {
      console.error('Error saving salary:', error);
      if (error.response?.data?.error) {
        alert('Error: ' + error.response.data.error);
      } else {
        alert('Error saving salary. Make sure the employee exists in the database.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (salary) => {
    setEditingId(salary.SalaryID);
    setFormData({
      employeeNumber: salary.employeeNumber,
      GrossSalary: salary.GrossSalary.toString(),
      TotalDeduction: salary.TotalDeduction.toString(),
      NetSalary: salary.NetSalary.toString(),
      month: salary.month
    });
    setShowForm(true);
  };

  const handleDelete = async (id, employeeName) => {
    if (window.confirm(`Are you sure you want to delete salary record for ${employeeName}?`)) {
      try {
        await axios.delete(`/api/salaries/${id}`);
        alert('Salary deleted successfully!');
        fetchSalaries();
      } catch (error) {
        console.error('Error deleting salary:', error);
        alert('Error deleting salary: ' + (error.response?.data?.error || error.message));
      }
    }
  };

  const formatRWF = (amount) => {
    return new Intl.NumberFormat('rw-RW', { style: 'currency', currency: 'RWF' }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="container mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Salary Management</h1>
            <button
              onClick={() => {
                setShowForm(!showForm);
                setEditingId(null);
                setFormData({
                  employeeNumber: '',
                  GrossSalary: '',
                  TotalDeduction: '',
                  NetSalary: '',
                  month: ''
                });
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
            >
              {showForm ? 'Cancel' : '+ Add Salary'}
            </button>
          </div>

          {showForm && (
            <div className="bg-gray-50 rounded-lg p-6 mb-6 border">
              <h2 className="text-xl font-semibold mb-4">{editingId ? 'Edit Salary' : 'Add New Salary'}</h2>
              
              {employees.length === 0 && (
                <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded mb-4">
                  ⚠️ No employees found. Please add employees first before adding salary records.
                  <button 
                    onClick={() => window.location.href = '/employee'}
                    className="ml-2 text-blue-600 underline"
                  >
                    Go to Employee page
                  </button>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Select Employee *
                  </label>
                  <select
                    name="employeeNumber"
                    value={formData.employeeNumber}
                    onChange={handleEmployeeSelect}
                    className="border rounded-md p-2 w-full"
                    required
                    disabled={editingId !== null}
                  >
                    <option value="">-- Select Employee --</option>
                    {employees.map(emp => (
                      <option key={emp.employeeNumber} value={emp.employeeNumber}>
                        {emp.employeeNumber} - {emp.FirstName} {emp.LastName} ({emp.Position})
                      </option>
                    ))}
                  </select>
                  {editingId && (
                    <p className="text-xs text-gray-500 mt-1">Employee cannot be changed when editing</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Month *
                  </label>
                  <input
                    type="month"
                    name="month"
                    value={formData.month}
                    onChange={handleChange}
                    className="border rounded-md p-2 w-full"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Gross Salary (RWF) *
                  </label>
                  <input
                    type="number"
                    name="GrossSalary"
                    placeholder="Gross Salary"
                    value={formData.GrossSalary}
                    onChange={handleChange}
                    className="border rounded-md p-2 w-full"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Deduction (RWF) *
                  </label>
                  <input
                    type="number"
                    name="TotalDeduction"
                    placeholder="Total Deduction"
                    value={formData.TotalDeduction}
                    onChange={handleChange}
                    className="border rounded-md p-2 w-full"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Net Salary (RWF)
                  </label>
                  <input
                    type="number"
                    name="NetSalary"
                    placeholder="Net Salary (Auto-calculated)"
                    value={formData.NetSalary}
                    readOnly
                    className="border rounded-md p-2 w-full bg-gray-100"
                  />
                  <p className="text-xs text-gray-500 mt-1">Auto-calculated: Gross - Deduction</p>
                </div>
                
                <div className="md:col-span-2">
                  <button 
                    type="submit" 
                    disabled={loading || employees.length === 0}
                    className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : (editingId ? 'Update Salary' : 'Save Salary')}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="overflow-x-auto">
            {salaries.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p className="text-lg">No salary records found</p>
                <p className="text-sm mt-2">Click "Add Salary" to create your first salary record</p>
              </div>
            ) : (
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-800 text-white">
                    <th className="p-3 text-left">Employee</th>
                    <th className="p-3 text-left">Position</th>
                    <th className="p-3 text-left">Department</th>
                    <th className="p-3 text-left">Gross Salary</th>
                    <th className="p-3 text-left">Deduction</th>
                    <th className="p-3 text-left">Net Salary</th>
                    <th className="p-3 text-left">Month</th>
                    <th className="p-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {salaries.map((salary, index) => (
                    <tr key={salary.SalaryID} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                      <td className="p-3 border">
                        {salary.FirstName} {salary.LastName}
                        <br />
                        <span className="text-xs text-gray-500">({salary.employeeNumber})</span>
                      </td>
                      <td className="p-3 border">{salary.Position}</td>
                      <td className="p-3 border">{salary.DepartementName || 'N/A'}</td>
                      <td className="p-3 border">{formatRWF(salary.GrossSalary)}</td>
                      <td className="p-3 border text-red-600">{formatRWF(salary.TotalDeduction)}</td>
                      <td className="p-3 border text-green-600 font-semibold">{formatRWF(salary.NetSalary)}</td>
                      <td className="p-3 border">{salary.month}</td>
                      <td className="p-3 border">
                        <button
                          onClick={() => handleEdit(salary)}
                          className="bg-yellow-500 text-white px-3 py-1 rounded-md hover:bg-yellow-600 mr-2"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(salary.SalaryID, `${salary.FirstName} ${salary.LastName}`)}
                          className="bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Salary;