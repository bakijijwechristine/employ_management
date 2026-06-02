// frontend-project/src/components/Employee.js
import React, { useState, useEffect } from 'react';
import axios from '../config/axios';

function Employee() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    employeeNumber: '',
    FirstName: '',
    LastName: '',
    Position: '',
    Address: '',
    Telephone: '',
    Gender: '',
    hiredDate: '',
    DepartementCode: ''
  });

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get('/api/employees');
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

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
      await axios.post('/api/employees', formData);
      alert('Employee added successfully!');
      setShowForm(false);
      setFormData({
        employeeNumber: '',
        FirstName: '',
        LastName: '',
        Position: '',
        Address: '',
        Telephone: '',
        Gender: '',
        hiredDate: '',
        DepartementCode: ''
      });
      fetchEmployees();
    } catch (error) {
      alert('Error adding employee: ' + (error.response?.data?.error || error.message));
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="container mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Employee Management</h1>
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
            >
              {showForm ? 'Cancel' : '+ Add Employee'}
            </button>
          </div>

          {showForm && (
            <div className="bg-gray-50 rounded-lg p-6 mb-6 border">
              <h2 className="text-xl font-semibold mb-4">Add New Employee</h2>
              <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  name="employeeNumber"
                  placeholder="Employee Number*"
                  value={formData.employeeNumber}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                  required
                />
                <input
                  type="text"
                  name="FirstName"
                  placeholder="First Name*"
                  value={formData.FirstName}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                  required
                />
                <input
                  type="text"
                  name="LastName"
                  placeholder="Last Name*"
                  value={formData.LastName}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                  required
                />
                <input
                  type="text"
                  name="Position"
                  placeholder="Position*"
                  value={formData.Position}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                  required
                />
                <textarea
                  name="Address"
                  placeholder="Address"
                  value={formData.Address}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                  rows="2"
                />
                <input
                  type="text"
                  name="Telephone"
                  placeholder="Telephone"
                  value={formData.Telephone}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                />
                <select
                  name="Gender"
                  value={formData.Gender}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                <input
                  type="date"
                  name="hiredDate"
                  value={formData.hiredDate}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                />
                <select
                  name="DepartementCode"
                  value={formData.DepartementCode}
                  onChange={handleChange}
                  className="border rounded-md p-2"
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map(dept => (
                    <option key={dept.DepartementCode} value={dept.DepartementCode}>
                      {dept.DepartementName}
                    </option>
                  ))}
                </select>
                <div className="md:col-span-2">
                  <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700">
                    Save Employee
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-800 text-white">
                  <th className="p-3 text-left">Employee #</th>
                  <th className="p-3 text-left">Full Name</th>
                  <th className="p-3 text-left">Position</th>
                  <th className="p-3 text-left">Department</th>
                  <th className="p-3 text-left">Gender</th>
                  <th className="p-3 text-left">Hired Date</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp, index) => (
                  <tr key={emp.employeeNumber} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                    <td className="p-3 border">{emp.employeeNumber}</td>
                    <td className="p-3 border">{emp.FirstName} {emp.LastName}</td>
                    <td className="p-3 border">{emp.Position}</td>
                    <td className="p-3 border">{emp.DepartementName || 'N/A'}</td>
                    <td className="p-3 border">{emp.Gender}</td>
                    <td className="p-3 border">{emp.hiredDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Employee;