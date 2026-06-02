// frontend-project/src/components/Dashboard.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalDepartments: 0,
    totalSalaryThisMonth: 0,
    averageSalary: 0,
    monthlyTrend: []
  });
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [recentSalaries, setRecentSalaries] = useState([]);
  const [currentMonth, setCurrentMonth] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
    setCurrentMonth(new Date().toLocaleString('default', { month: 'long', year: 'numeric' }));
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch employees
      const employeesRes = await axios.get('/api/employees');
      const employees = employeesRes.data;
      
      // Fetch departments
      const deptsRes = await axios.get('/api/departments');
      const departments = deptsRes.data;
      
      // Fetch salaries
      const salariesRes = await axios.get('/api/salaries');
      const salaries = salariesRes.data;
      
      // Get current month salaries
      const currentDate = new Date();
      const currentMonthStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
      const currentMonthSalaries = salaries.filter(s => s.month === currentMonthStr);
      const totalSalaryThisMonth = currentMonthSalaries.reduce((sum, s) => sum + parseFloat(s.NetSalary), 0);
      
      // Calculate average salary
      const avgSalary = salaries.length > 0 
        ? salaries.reduce((sum, s) => sum + parseFloat(s.NetSalary), 0) / salaries.length 
        : 0;
      
      // Get last 5 employees
      const recentEmps = [...employees].slice(-5).reverse();
      
      // Get last 5 salaries
      const recentSal = [...salaries].slice(-5).reverse();
      
      // Monthly trend data (last 6 months)
      const monthlyData = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const monthName = date.toLocaleString('default', { month: 'short' });
        const monthSalaries = salaries.filter(s => s.month === monthStr);
        const total = monthSalaries.reduce((sum, s) => sum + parseFloat(s.NetSalary), 0);
        monthlyData.push({
          month: monthName,
          total: total,
          count: monthSalaries.length
        });
      }
      
      setStats({
        totalEmployees: employees.length,
        totalDepartments: departments.length,
        totalSalaryThisMonth: totalSalaryThisMonth,
        averageSalary: avgSalary,
        monthlyTrend: monthlyData
      });
      setRecentEmployees(recentEmps);
      setRecentSalaries(recentSal);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatRWF = (amount) => {
    return new Intl.NumberFormat('rw-RW', { style: 'currency', currency: 'RWF' }).format(amount);
  };

  const StatCard = ({ title, value, icon, color, onClick }) => (
    <div 
      onClick={onClick}
      className={`bg-white rounded-lg shadow-md p-6 cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-xl ${color}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-800 mt-2">{value}</p>
        </div>
        <div className="text-4xl">{icon}</div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your payroll system.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Employees"
            value={stats.totalEmployees}
            icon="👥"
            color="hover:bg-blue-50"
            onClick={() => navigate('/employee')}
          />
          <StatCard
            title="Total Departments"
            value={stats.totalDepartments}
            icon="🏢"
            color="hover:bg-green-50"
            onClick={() => navigate('/department')}
          />
          <StatCard
            title="This Month's Payroll"
            value={formatRWF(stats.totalSalaryThisMonth)}
            icon="💰"
            color="hover:bg-purple-50"
            onClick={() => navigate('/reports')}
          />
          <StatCard
            title="Average Net Salary"
            value={formatRWF(stats.averageSalary)}
            icon="📊"
            color="hover:bg-orange-50"
            onClick={() => navigate('/salary')}
          />
        </div>

        {/* Charts and Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Monthly Payroll Trend */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Monthly Payroll Trend</h2>
              <span className="text-sm text-gray-500">Last 6 months</span>
            </div>
            <div className="space-y-3">
              {stats.monthlyTrend.map((item, index) => {
                const maxTotal = Math.max(...stats.monthlyTrend.map(m => m.total), 1);
                const percentage = (item.total / maxTotal) * 100;
                return (
                  <div key={index}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{item.month}</span>
                      <span className="text-gray-600">{formatRWF(item.total)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-4 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">{item.count} employees paid</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Department Distribution */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => navigate('/employee')}
                className="bg-blue-600 text-white p-4 rounded-lg hover:bg-blue-700 transition text-center"
              >
                <div className="text-3xl mb-2">➕</div>
                <div className="font-semibold">Add Employee</div>
                <div className="text-sm opacity-90">Register new staff</div>
              </button>
              <button
                onClick={() => navigate('/salary')}
                className="bg-green-600 text-white p-4 rounded-lg hover:bg-green-700 transition text-center"
              >
                <div className="text-3xl mb-2">💰</div>
                <div className="font-semibold">Process Payroll</div>
                <div className="text-sm opacity-90">Create salary records</div>
              </button>
              <button
                onClick={() => navigate('/department')}
                className="bg-purple-600 text-white p-4 rounded-lg hover:bg-purple-700 transition text-center"
              >
                <div className="text-3xl mb-2">🏢</div>
                <div className="font-semibold">Manage Departments</div>
                <div className="text-sm opacity-90">Update department info</div>
              </button>
              <button
                onClick={() => navigate('/reports')}
                className="bg-orange-600 text-white p-4 rounded-lg hover:bg-orange-700 transition text-center"
              >
                <div className="text-3xl mb-2">📄</div>
                <div className="font-semibold">Generate Report</div>
                <div className="text-sm opacity-90">View monthly summary</div>
              </button>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Employees */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Recently Added Employees</h2>
              <button 
                onClick={() => navigate('/employee')}
                className="text-blue-600 text-sm hover:underline"
              >
                View All →
              </button>
            </div>
            <div className="space-y-3">
              {recentEmployees.length > 0 ? (
                recentEmployees.map((emp, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-bold">
                          {emp.FirstName?.[0]}{emp.LastName?.[0]}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold">{emp.FirstName} {emp.LastName}</p>
                        <p className="text-sm text-gray-500">{emp.Position}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">{emp.DepartementName || 'No Dept'}</p>
                      <p className="text-xs text-gray-400">{emp.hiredDate}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No employees added yet</p>
              )}
            </div>
          </div>

          {/* Recent Salary Records */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Recent Salary Transactions</h2>
              <button 
                onClick={() => navigate('/salary')}
                className="text-blue-600 text-sm hover:underline"
              >
                View All →
              </button>
            </div>
            <div className="space-y-3">
              {recentSalaries.length > 0 ? (
                recentSalaries.map((salary, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-semibold">{salary.FirstName} {salary.LastName}</p>
                      <p className="text-sm text-gray-500">{salary.Position}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">{formatRWF(salary.NetSalary)}</p>
                      <p className="text-xs text-gray-400">{salary.month}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No salary records yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Current Month Summary */}
        <div className="mt-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-md p-6 text-white">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div>
              <h3 className="text-xl font-bold">{currentMonth} Summary</h3>
              <p className="text-blue-100 mt-1">Current payroll cycle status</p>
            </div>
            <div className="flex space-x-8 mt-4 md:mt-0">
              <div className="text-center">
                <p className="text-2xl font-bold">{stats.monthlyTrend[stats.monthlyTrend.length - 1]?.count || 0}</p>
                <p className="text-sm text-blue-100">Employees Paid</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{formatRWF(stats.totalSalaryThisMonth)}</p>
                <p className="text-sm text-blue-100">Total Payout</p>
              </div>
              <div className="text-center">
                <button 
                  onClick={() => navigate('/reports')}
                  className="bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
                >
                  View Full Report →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;