const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res) => {
  const { date, employee_id, month, year } = req.query;

  let queryText = `
    SELECT a.*, e.first_name, e.last_name, e.department 
    FROM attendance a
    JOIN employees e ON a.employee_id = e.id
    WHERE 1=1
  `;
  const queryParams = [];
  let paramCount = 1;

  if (date) {
    queryText += ` AND a.date = $${paramCount}`;
    queryParams.push(date);
    paramCount++;
  }

  if (employee_id) {
    queryText += ` AND a.employee_id = $${paramCount}`;
    queryParams.push(employee_id);
    paramCount++;
  }

  if (month && year) {
    queryText += ` AND EXTRACT(MONTH FROM a.date) = $${paramCount} AND EXTRACT(YEAR FROM a.date) = $${paramCount + 1}`;
    queryParams.push(month);
    queryParams.push(year);
    paramCount += 2;
  }

  queryText += ' ORDER BY a.date DESC, a.check_in DESC';

  try {
    const result = await db.query(queryText, queryParams);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching attendance:', err);
    res.status(500).json({ error: 'Server error fetching attendance' });
  }
});

router.post('/check-in', authenticateToken, async (req, res) => {
  let employeeId = req.user.employee_id;

  if (req.user.role === 'Admin' && req.body.employee_id) {
    employeeId = req.body.employee_id;
  }

  if (!employeeId) {
    return res.status(400).json({ error: 'Employee ID is required (no employee profile linked to user)' });
  }

  const today = new Date().toISOString().split('T')[0];
  const now = new Date();
  const timeString = now.toTimeString().split(' ')[0];

  try {
    const empCheck = await db.query('SELECT * FROM employees WHERE id = $1', [employeeId]);
    if (empCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const checkExist = await db.query('SELECT * FROM attendance WHERE employee_id = $1 AND date = $2', [employeeId, today]);
    if (checkExist.rows.length > 0) {
      return res.status(400).json({ error: 'Already checked in for today' });
    }

    let status = 'Present';
    const checkInHour = now.getHours();
    const checkInMinute = now.getMinutes();
    if (checkInHour > 9 || (checkInHour === 9 && checkInMinute > 30)) {
      status = 'Late';
    }

    const result = await db.query(
      `INSERT INTO attendance (employee_id, date, check_in, status)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [employeeId, today, timeString, status]
    );

    res.status(201).json({ message: 'Checked in successfully', record: result.rows[0] });
  } catch (err) {
    console.error('Error logging check-in:', err);
    res.status(500).json({ error: 'Server error logging check-in' });
  }
});

router.post('/check-out', authenticateToken, async (req, res) => {
  let employeeId = req.user.employee_id;

  if (req.user.role === 'Admin' && req.body.employee_id) {
    employeeId = req.body.employee_id;
  }

  if (!employeeId) {
    return res.status(400).json({ error: 'Employee ID is required' });
  }

  const today = new Date().toISOString().split('T')[0];
  const now = new Date();
  const timeString = now.toTimeString().split(' ')[0];

  try {
    const checkExist = await db.query('SELECT * FROM attendance WHERE employee_id = $1 AND date = $2', [employeeId, today]);
    if (checkExist.rows.length === 0) {
      return res.status(400).json({ error: 'No check-in record found for today. Please check-in first.' });
    }

    const record = checkExist.rows[0];
    if (record.check_out) {
      return res.status(400).json({ error: 'Already checked out for today' });
    }

    const result = await db.query(
      `UPDATE attendance 
       SET check_out = $1 
       WHERE id = $2 
       RETURNING *`,
      [timeString, record.id]
    );

    res.json({ message: 'Checked out successfully', record: result.rows[0] });
  } catch (err) {
    console.error('Error logging check-out:', err);
    res.status(500).json({ error: 'Server error logging check-out' });
  }
});

router.put('/:id', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { id } = req.params;
  const { check_in, check_out, status, date } = req.body;

  if (!status || !date) {
    return res.status(400).json({ error: 'Required fields: date, status' });
  }

  try {
    const recordCheck = await db.query('SELECT * FROM attendance WHERE id = $1', [id]);
    if (recordCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Attendance record not found' });
    }

    const result = await db.query(
      `UPDATE attendance SET 
        date = $1,
        check_in = $2,
        check_out = $3,
        status = $4
       WHERE id = $5 
       RETURNING *`,
      [date, check_in || null, check_out || null, status, id]
    );

    res.json({ message: 'Attendance record updated successfully', record: result.rows[0] });
  } catch (err) {
    console.error('Error updating attendance record:', err);
    res.status(500).json({ error: 'Server error updating attendance record' });
  }
});

module.exports = router;
