const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res) => {
  const { month, year } = req.query;
  let employeeId = req.query.employee_id;

  if (req.user.role === 'Employee') {
    employeeId = req.user.employee_id;
  }

  let queryText = `
    SELECT s.*, e.first_name, e.last_name, e.department, e.position 
    FROM salaries s
    JOIN employees e ON s.employee_id = e.id
    WHERE 1=1
  `;
  const queryParams = [];
  let paramCount = 1;

  if (employeeId) {
    queryText += ` AND s.employee_id = $${paramCount}`;
    queryParams.push(employeeId);
    paramCount++;
  }

  if (month) {
    queryText += ` AND s.month = $${paramCount}`;
    queryParams.push(parseInt(month, 10));
    paramCount++;
  }

  if (year) {
    queryText += ` AND s.year = $${paramCount}`;
    queryParams.push(parseInt(year, 10));
    paramCount++;
  }

  queryText += ' ORDER BY s.year DESC, s.month DESC, e.id ASC';

  try {
    const result = await db.query(queryText, queryParams);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching salaries:', err);
    res.status(500).json({ error: 'Server error fetching salaries' });
  }
});

router.post('/generate', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { month, year } = req.body;

  if (!month || !year) {
    return res.status(400).json({ error: 'Required fields: month, year' });
  }

  const parsedMonth = parseInt(month, 10);
  const parsedYear = parseInt(year, 10);

  if (parsedMonth < 1 || parsedMonth > 12) {
    return res.status(400).json({ error: 'Month must be between 1 and 12' });
  }

  try {
    const employeesResult = await db.query("SELECT id, salary FROM employees WHERE status = 'Active'");
    const activeEmployees = employeesResult.rows;

    if (activeEmployees.length === 0) {
      return res.status(400).json({ error: 'No active employees found to generate salaries for' });
    }

    const generatedSlips = [];

    for (const emp of activeEmployees) {
      const baseSalary = parseFloat(emp.salary);

      const startDate = `${parsedYear}-${String(parsedMonth).padStart(2, '0')}-01`;
      const endDate = new Date(parsedYear, parsedMonth, 0).toISOString().split('T')[0];

      const attendanceResult = await db.query(
        `SELECT COUNT(*) FROM attendance 
         WHERE employee_id = $1 AND date >= $2 AND date <= $3 AND status = 'Absent'`,
        [emp.id, startDate, endDate]
      );
      const absentCount = parseInt(attendanceResult.rows[0].count, 10);

      const dailyRate = baseSalary / 30;
      const deductions = parseFloat((absentCount * dailyRate).toFixed(2));
      const allowances = 0.00; // Allowances placeholder (could be expanded)
      const netSalary = parseFloat((baseSalary + allowances - deductions).toFixed(2));

      const result = await db.query(
        `INSERT INTO salaries (employee_id, month, year, base_salary, allowances, deductions, net_salary, payment_status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'Pending')
         ON CONFLICT (employee_id, month, year) 
         DO UPDATE SET 
            base_salary = EXCLUDED.base_salary,
            allowances = EXCLUDED.allowances,
            deductions = EXCLUDED.deductions,
            net_salary = EXCLUDED.net_salary
         RETURNING *`,
        [emp.id, parsedMonth, parsedYear, baseSalary, allowances, deductions, netSalary]
      );

      generatedSlips.push(result.rows[0]);
    }

    res.status(201).json({
      message: `Salary slips generated successfully for ${parsedMonth}/${parsedYear}`,
      count: generatedSlips.length,
      records: generatedSlips,
    });
  } catch (err) {
    console.error('Error generating salaries:', err);
    res.status(500).json({ error: 'Server error generating salaries' });
  }
});

router.put('/:id', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { id } = req.params;
  const { payment_status } = req.body; // Expects 'Paid' or 'Pending'

  if (!payment_status || !['Paid', 'Pending'].includes(payment_status)) {
    return res.status(400).json({ error: 'payment_status must be Paid or Pending' });
  }

  const paymentDate = payment_status === 'Paid' ? new Date() : null;

  try {
    const checkResult = await db.query('SELECT * FROM salaries WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Salary record not found' });
    }

    const result = await db.query(
      `UPDATE salaries 
       SET payment_status = $1, payment_date = $2 
       WHERE id = $3 
       RETURNING *`,
      [payment_status, paymentDate, id]
    );

    res.json({ message: `Salary record status updated to ${payment_status}`, record: result.rows[0] });
  } catch (err) {
    console.error('Error updating salary record:', err);
    res.status(500).json({ error: 'Server error updating salary record' });
  }
});

module.exports = router;
