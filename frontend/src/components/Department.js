// frontend-project/src/components/Department.js
import React, { useState, useEffect } from 'react';
import axios from '../config/axios';

function Department() {
  const [departments, setDepartments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    DepartementCode: '',
    DepartementName: '',
    GrossSalary: '',
    TotalDeduction: ''
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await axios.get('/api/departments');
      setDepartments(response.data);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/departments', formData);
      alert('Department added successfully!');
      setShowForm(false);
      setFormData({
        DepartementCode: '',
        DepartementName: '',
        GrossSalary: '',
        TotalDeduction: ''
      });
      fetchDepartments();
    } catch (error) {
      alert('Error adding department: ' + (error.response?.data?.error || error.message));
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
            <h1 className="text-2xl font-bold text-gray-800">Department Management</h1>
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
            >
              {showForm ? 'Cancel' : '+ Add Department'}
            </button>
          </div>

          {showForm && (
            <div className="bg-gray-50 rounded-lg p-6 mb-6 border">
              <h2 className="text-xl font-semibold mb-4">Add New Department</h2>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  name="DepartementCode"
                  placeholder="Department Code* (e.g., CW)"
                  value={formData.DepartementCode}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                  required
                />
                <input
                  type="text"
                  name="DepartementName"
                  placeholder="Department Name*"
                  value={formData.DepartementName}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                  required
                />
                <input
                  type="number"
                  name="GrossSalary"
                  placeholder="Gross Salary (RWF)*"
                  value={formData.GrossSalary}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                  required
                />
                <input
                  type="number"
                  name="TotalDeduction"
                  placeholder="Total Deduction (RWF)*"
                  value={formData.TotalDeduction}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                  required
                />
                <div className="md:col-span-2">
                  <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700">
                    Save Department
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-800 text-white">
                  <th className="p-3 text-left">Code</th>
                  <th className="p-3 text-left">Department Name</th>
                  <th className="p-3 text-left">Gross Salary</th>
                  <th className="p-3 text-left">Total Deduction</th>
                  <th className="p-3 text-left">Net Salary</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept, index) => {
                  const netSalary = dept.GrossSalary - dept.TotalDeduction;
                  return (
                    <tr key={dept.DepartementCode} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                      <td className="p-3 border font-semibold">{dept.DepartementCode}</td>
                      <td className="p-3 border">{dept.DepartementName}</td>
                      <td className="p-3 border">{formatRWF(dept.GrossSalary)}</td>
                      <td className="p-3 border text-red-600">{formatRWF(dept.TotalDeduction)}</td>
                      <td className="p-3 border text-green-600 font-semibold">{formatRWF(netSalary)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Department;