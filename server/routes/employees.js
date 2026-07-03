const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res) => {
  const { search, department, status } = req.query;

  let queryText = 'SELECT * FROM employees WHERE 1=1';
  const queryParams = [];
  let paramCount = 1; // Counter to keep track of dynamic parameterized placeholders ($1, $2, etc.)

  if (search) {
    queryText += ` AND (
      first_name ILIKE $${paramCount} OR 
      last_name ILIKE $${paramCount} OR 
      email ILIKE $${paramCount} OR 
      department ILIKE $${paramCount} OR 
      position ILIKE $${paramCount}
    )`;
    queryParams.push(`%${search}%`); // % wraps the term for partial SQL wildcard matching
    paramCount++;
  }

  if (department) {
    queryText += ` AND department = $${paramCount}`;
    queryParams.push(department);
    paramCount++;
  }

  if (status) {
    queryText += ` AND status = $${paramCount}`;
    queryParams.push(status);
    paramCount++;
  }

  queryText += ' ORDER BY id DESC';

  try {
    const result = await db.query(queryText, queryParams);
    res.json(result.rows); // Return rows array as JSON to client
  } catch (err) {
    console.error('Error fetching employees:', err);
    res.status(500).json({ error: 'Server error fetching employees' });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const result = await db.query('SELECT * FROM employees WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching employee details:', err);
    res.status(500).json({ error: 'Server error fetching employee details' });
  }
});

router.post('/', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { first_name, last_name, email, phone, department, position, date_joined, status, salary } = req.body;

  if (!first_name || !last_name || !email || !department || !position) {
    return res.status(400).json({ error: 'Required fields: first_name, last_name, email, department, position' });
  }

  try {
    const emailCheck = await db.query('SELECT * FROM employees WHERE email = $1', [email]);
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const result = await db.query(
      `INSERT INTO employees 
        (first_name, last_name, email, phone, department, position, date_joined, status, salary) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [
        first_name,
        last_name,
        email,
        phone || null,
        department,
        position,
        date_joined || new Date(),
        status || 'Active',
        salary || 0.0,
      ]
    );

    res.status(201).json({ message: 'Employee created successfully', employee: result.rows[0] });
  } catch (err) {
    console.error('Error creating employee:', err);
    res.status(500).json({ error: 'Server error creating employee' });
  }
});

router.put('/:id', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { id } = req.params;
  const { first_name, last_name, email, phone, department, position, date_joined, status, salary } = req.body;

  if (!first_name || !last_name || !email || !department || !position) {
    return res.status(400).json({ error: 'Required fields: first_name, last_name, email, department, position' });
  }

  try {
    const empCheck = await db.query('SELECT * FROM employees WHERE id = $1', [id]);
    if (empCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const emailCheck = await db.query('SELECT * FROM employees WHERE email = $1 AND id != $2', [email, id]);
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ error: 'Email is already taken by another employee' });
    }

    const result = await db.query(
      `UPDATE employees SET 
        first_name = $1, 
        last_name = $2, 
        email = $3, 
        phone = $4, 
        department = $5, 
        position = $6, 
        date_joined = $7, 
        status = $8, 
        salary = $9,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $10 
       RETURNING *`,
      [first_name, last_name, email, phone, department, position, date_joined, status, salary, id]
    );

    res.json({ message: 'Employee updated successfully', employee: result.rows[0] });
  } catch (err) {
    console.error('Error updating employee:', err);
    res.status(500).json({ error: 'Server error updating employee' });
  }
});

router.delete('/:id', authenticateToken, authorizeRoles('Admin'), async (req, res) => {
  const { id } = req.params;

  try {
    const check = await db.query('SELECT * FROM employees WHERE id = $1', [id]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    await db.query('DELETE FROM employees WHERE id = $1', [id]);
    res.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    console.error('Error deleting employee:', err);
    res.status(500).json({ error: 'Server error deleting employee' });
  }
});

module.exports = router;
