const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res) => {
  const { status } = req.query;
  let employeeId = req.query.employee_id;

  if (req.user.role === 'Employee') {
    employeeId = req.user.employee_id;
  }

  let queryText = `
    SELECT l.*, e.first_name, e.last_name, e.department, e.position 
    FROM leaves l
    JOIN employees e ON l.employee_id = e.id
    WHERE 1=1
  `;
  const queryParams = [];
  let paramCount = 1;

  if (employeeId) {
    queryText += ` AND l.employee_id = $${paramCount}`;
    queryParams.push(employeeId);
    paramCount++;
  }

  if (status) {
    queryText += ` AND l.status = $${paramCount}`;
    queryParams.push(status);
    paramCount++;
  }

  queryText += ' ORDER BY l.applied_at DESC';

  try {
    const result = await db.query(queryText, queryParams);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching leaves:', err);
    res.status(500).json({ error: 'Server error fetching leaves' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  let employeeId = req.user.employee_id;
  const { leave_type, start_date, end_date, reason } = req.body;

  if (req.user.role === 'Admin' && req.body.employee_id) {
    employeeId = req.body.employee_id;
  }

  if (!employeeId) {
    return res.status(400).json({ error: 'Employee ID is required (no employee profile linked to user)' });
  }

  if (!leave_type || !start_date || !end_date) {
    return res.status(400).json({ error: 'Required fields: leave_type, start_date, end_date' });
  }

  if (new Date(end_date) < new Date(start_date)) {
    return res.status(400).json({ error: 'End date cannot be before start date' });
  }

  try {
    const empCheck = await db.query('SELECT * FROM employees WHERE id = $1', [employeeId]);
    if (empCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const result = await db.query(
      `INSERT INTO leaves (employee_id, leave_type, start_date, end_date, reason, status)
       VALUES ($1, $2, $3, $4, $5, 'Pending')
       RETURNING *`,
      [employeeId, leave_type, start_date, end_date, reason || null]
    );

    res.status(201).json({ message: 'Leave request submitted successfully', leave: result.rows[0] });
  } catch (err) {
    console.error('Error submitting leave request:', err);
    res.status(500).json({ error: 'Server error submitting leave request' });
  }
});

router.put('/:id', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // Expects 'Approved' or 'Rejected'

  if (!status || !['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ error: 'Status must be Approved or Rejected' });
  }

  try {
    const leaveCheck = await db.query('SELECT * FROM leaves WHERE id = $1', [id]);
    if (leaveCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    const result = await db.query(
      `UPDATE leaves 
       SET status = $1 
       WHERE id = $2 
       RETURNING *`,
      [status, id]
    );

    res.json({ message: `Leave request ${status.toLowerCase()} successfully`, leave: result.rows[0] });
  } catch (err) {
    console.error('Error updating leave status:', err);
    res.status(500).json({ error: 'Server error updating leave status' });
  }
});

module.exports = router;
