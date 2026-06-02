const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 5000;

// CORS configuration
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    secret: 'smartpark_secret_key_2025',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: false,
        maxAge: 3600000,
        httpOnly: true
    }
}));

// MySQL Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'EPMS'
});

db.connect((err) => {
    if (err) {
        console.error('❌ MySQL Error:', err.message);
        return;
    }
    console.log('✅ Connected to MySQL');
    initDB();
});

function initDB() {
    db.query('CREATE DATABASE IF NOT EXISTS EPMS', (err) => {
        if (err) return;
        db.query('USE EPMS', (err) => {
            if (err) return;
            createTables();
        });
    });
}

function createTables() {
    const tables = [
        `CREATE TABLE IF NOT EXISTS Department (
            DepartementCode VARCHAR(10) PRIMARY KEY,
            DepartementName VARCHAR(100) NOT NULL,
            GrossSalary DECIMAL(10,2) NOT NULL,
            TotalDeduction DECIMAL(10,2) NOT NULL
        )`,
        
        `CREATE TABLE IF NOT EXISTS Employee (
            employeeNumber VARCHAR(20) PRIMARY KEY,
            FirstName VARCHAR(50) NOT NULL,
            LastName VARCHAR(50) NOT NULL,
            Position VARCHAR(100) NOT NULL,
            Address TEXT,
            Telephone VARCHAR(20),
            Gender VARCHAR(10),
            hiredDate DATE,
            DepartementCode VARCHAR(10),
            FOREIGN KEY (DepartementCode) REFERENCES Department(DepartementCode)
        )`,
        
        `CREATE TABLE IF NOT EXISTS Salary (
            SalaryID INT AUTO_INCREMENT PRIMARY KEY,
            employeeNumber VARCHAR(20),
            GrossSalary DECIMAL(10,2) NOT NULL,
            TotalDeduction DECIMAL(10,2) NOT NULL,
            NetSalary DECIMAL(10,2) NOT NULL,
            month VARCHAR(20) NOT NULL,
            FOREIGN KEY (employeeNumber) REFERENCES Employee(employeeNumber)
        )`,
        
        `CREATE TABLE IF NOT EXISTS Users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(50) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            email VARCHAR(100),
            fullName VARCHAR(100),
            createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
    ];
    
    tables.forEach(table => {
        db.query(table, (err) => {
            if (err) console.error('Table error:', err);
        });
    });
    
    // Insert default data
    db.query("SELECT * FROM Department", (err, results) => {
        if (!err && results.length === 0) {
            db.query(`INSERT INTO Department VALUES 
                ('CW', 'Carwash', 300000, 20000),
                ('ST', 'Stock', 200000, 5000),
                ('MC', 'Mechanic', 450000, 40000),
                ('ADMS', 'Administration Staff', 600000, 70000)`);
        }
    });
    
    // Create admin user
    db.query("SELECT * FROM Users WHERE username = 'admin'", async (err, results) => {
        if (!err && results.length === 0) {
            const hash = await bcrypt.hash('admin123', 10);
            db.query("INSERT INTO Users (username, password, fullName) VALUES ('admin', ?, 'Admin')", [hash]);
        }
    });
    
    console.log('\n✅ Database ready');
    console.log('========================================');
    console.log('🚀 Backend: http://localhost:5000');
    console.log('📝 Login: admin / admin123');
    console.log('========================================\n');
}

// ============ TEST ENDPOINT ============
app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is working!', time: new Date() });
});

// ============ CHECK AUTH ============
app.get('/api/check-auth', (req, res) => {
    if (req.session.user) {
        res.json({ authenticated: true, user: req.session.user });
    } else {
        res.json({ authenticated: false });
    }
});

// ============ REGISTER ============
app.post('/api/register', async (req, res) => {
    const { username, password, confirmPassword, email, fullName } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
    }
    if (password !== confirmPassword) {
        return res.status(400).json({ error: 'Passwords do not match' });
    }
    
    db.query('SELECT * FROM Users WHERE username = ?', [username], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length > 0) {
            return res.status(400).json({ error: 'Username already exists' });
        }
        
        const hash = await bcrypt.hash(password, 10);
        db.query('INSERT INTO Users (username, password, email, fullName) VALUES (?, ?, ?, ?)',
            [username, hash, email, fullName], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, message: 'Registration successful!' });
        });
    });
});

// ============ LOGIN ============
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
    }
    
    db.query('SELECT * FROM Users WHERE username = ?', [username], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        const user = results[0];
        const match = await bcrypt.compare(password, user.password);
        
        if (!match) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        req.session.user = {
            id: user.id,
            username: user.username,
            fullName: user.fullName
        };
        
        res.json({
            success: true,
            message: 'Login successful',
            user: { username: user.username }
        });
    });
});

// ============ LOGOUT ============
app.post('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

// ============ EMPLOYEE ROUTES ============
app.get('/api/employees', (req, res) => {
    db.query(`SELECT e.*, d.DepartementName FROM Employee e 
              LEFT JOIN Department d ON e.DepartementCode = d.DepartementCode`, 
              (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/employees', (req, res) => {
    const { employeeNumber, FirstName, LastName, Position, Address, Telephone, Gender, hiredDate, DepartementCode } = req.body;
    db.query(`INSERT INTO Employee VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [employeeNumber, FirstName, LastName, Position, Address, Telephone, Gender, hiredDate, DepartementCode],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
});

// ============ DEPARTMENT ROUTES ============
app.get('/api/departments', (req, res) => {
    db.query('SELECT * FROM Department', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/departments', (req, res) => {
    const { DepartementCode, DepartementName, GrossSalary, TotalDeduction } = req.body;
    db.query('INSERT INTO Department VALUES (?, ?, ?, ?)',
        [DepartementCode, DepartementName, GrossSalary, TotalDeduction],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
});

// ============ SALARY ROUTES ============
app.get('/api/salaries', (req, res) => {
    db.query(`SELECT s.*, e.FirstName, e.LastName, e.Position, d.DepartementName 
              FROM Salary s
              JOIN Employee e ON s.employeeNumber = e.employeeNumber
              LEFT JOIN Department d ON e.DepartementCode = d.DepartementCode
              ORDER BY s.month DESC`, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.post('/api/salaries', (req, res) => {
    const { employeeNumber, GrossSalary, TotalDeduction, NetSalary, month } = req.body;
    db.query('INSERT INTO Salary (employeeNumber, GrossSalary, TotalDeduction, NetSalary, month) VALUES (?, ?, ?, ?, ?)',
        [employeeNumber, GrossSalary, TotalDeduction, NetSalary, month],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
});

app.put('/api/salaries/:id', (req, res) => {
    const { id } = req.params;
    const { GrossSalary, TotalDeduction, NetSalary, month } = req.body;
    db.query('UPDATE Salary SET GrossSalary=?, TotalDeduction=?, NetSalary=?, month=? WHERE SalaryID=?',
        [GrossSalary, TotalDeduction, NetSalary, month, id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
});

app.delete('/api/salaries/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM Salary WHERE SalaryID=?', [id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
});

// ============ MONTHLY REPORT ============
app.get('/api/monthly-report/:month', (req, res) => {
    const { month } = req.params;
    db.query(`SELECT e.FirstName, e.LastName, e.Position, d.DepartementName, s.NetSalary, s.month
              FROM Salary s
              JOIN Employee e ON s.employeeNumber = e.employeeNumber
              LEFT JOIN Department d ON e.DepartementCode = d.DepartementCode
              WHERE s.month = ?`, [month], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`🧪 Test: http://localhost:${PORT}/api/test\n`);
});