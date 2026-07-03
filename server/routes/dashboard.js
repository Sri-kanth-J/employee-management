const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

router.get('/stats', authenticateToken, async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  try {
    const activeEmpRes = await db.query("SELECT COUNT(*) FROM employees WHERE status = 'Active'");
    const totalActiveEmployees = parseInt(activeEmpRes.rows[0].count, 10);

    const attendanceRes = await db.query(
      "SELECT COUNT(*) FROM attendance WHERE date = $1 AND status IN ('Present', 'Late', 'Half Day')",
      [today]
    );
    const presentToday = parseInt(attendanceRes.rows[0].count, 10);

    const leavesRes = await db.query("SELECT COUNT(*) FROM leaves WHERE status = 'Pending'");
    const pendingLeaves = parseInt(leavesRes.rows[0].count, 10);

    const payrollRes = await db.query(
      "SELECT SUM(net_salary) FROM salaries WHERE month = $1 AND year = $2",
      [currentMonth, currentYear]
    );
    const totalPayroll = parseFloat(payrollRes.rows[0].sum || 0).toFixed(2);

    const todayAttendanceRes = await db.query(
      `SELECT a.*, e.first_name, e.last_name, e.department, e.position 
       FROM attendance a
       JOIN employees e ON a.employee_id = e.id
       WHERE a.date = $1
       ORDER BY a.check_in DESC
       LIMIT 5`,
      [today]
    );

    res.json({
      totalActiveEmployees,
      presentToday,
      pendingLeaves,
      totalPayroll,
      recentAttendance: todayAttendanceRes.rows,
    });
  } catch (err) {
    console.error('Error fetching dashboard stats:', err);
    res.status(500).json({ error: 'Server error fetching dashboard statistics' });
  }
});

router.get('/dept-distribution', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT 
        department, 
        COUNT(*) as employee_count, 
        ROUND(AVG(salary), 2) as average_salary 
       FROM employees 
       WHERE status = 'Active'
       GROUP BY department
       ORDER BY employee_count DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching department distribution:', err);
    res.status(500).json({ error: 'Server error fetching department distribution' });
  }
});

module.exports = router;
