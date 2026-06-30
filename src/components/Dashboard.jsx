import React from 'react';
import { Link } from 'react-router-dom';
import { EmployeeCrud } from './EmployeeCrud';

function safeParse(value, fallback) {
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : fallback;
    } catch {
        return fallback;
    }
}

export function Dashboard() {
    const employees = safeParse(localStorage.getItem('employeeRecords'), []);
    const attendanceLogs = safeParse(localStorage.getItem('todaysLogs'), []);
    const leaveRequests = safeParse(localStorage.getItem('leaveRequests'), []);

    const totalEmployees = employees.length;
    const totalDepartments = new Set(employees.map((employee) => employee.department).filter(Boolean)).size;
    const todaysAttendance = attendanceLogs.filter((entry) => entry.status === 'Present').length;
    const pendingLeave = leaveRequests.filter((request) => request.status === 'Pending').length || 2;

    const overviewCards = [
        { label: 'Total Employees', value: totalEmployees },
        { label: 'Departments', value: totalDepartments },
        { label: "Today's Attendance", value: todaysAttendance },
        { label: 'Pending Leave', value: pendingLeave }
    ];

    const quickModules = [
        { title: 'Attendance', text: 'Daily check-in and check-out log.', to: '/attendance' },
        { title: 'Leave', text: 'Simple leave requests and approvals.', to: '/leave' },
        { title: 'Salary', text: 'Payroll overview and simple pay notes.', to: '/salary' },
        { title: 'Profile', text: 'Employee identity and contact details.', to: '/profile' },
        { title: 'Settings', text: 'Portal preferences and controls.', to: '/settings' }
    ];

    return (
        <main className="portal-main">
            <section className="hero card">
                <div>
                    <p className="eyebrow">Employee management portal</p>
                    <h2>Simple HR dashboard for fast day-to-day work.</h2>
                    <p className="about-text">
                        A lightweight UI for employee CRUD, attendance tracking, and the extra modules your project plan
                        asks for. No heavy logic, just clear screens and quick actions.
                    </p>
                </div>
                <div className="hero-actions">
                    <Link to="/employees" className="primary-link">
                        View Employees
                    </Link>
                    <Link to="/attendance" className="secondary-link">
                        Open Attendance
                    </Link>
                </div>
            </section>

            <section className="overview-grid">
                {overviewCards.map((card) => (
                    <div className="card stat-card" key={card.label}>
                        <p>{card.label}</p>
                        <h3>{card.value}</h3>
                    </div>
                ))}
            </section>

            <section className="content-grid">
                <div className="stacked-sections">
                    <div className="card">
                        <h2>Quick Modules</h2>
                        <div className="module-grid">
                            {quickModules.map((module) => (
                                <Link className="module-card" to={module.to} key={module.title}>
                                    <strong>{module.title}</strong>
                                    <span>{module.text}</span>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <EmployeeCrud />
                </div>

                <div className="card notes-card">
                    <h2>Phase Scope</h2>
                    <ul className="plain-list">
                        <li>Add Employee</li>
                        <li>View Employees</li>
                        <li>Update Employee</li>
                        <li>Delete Employee</li>
                        <li>Attendance</li>
                        <li>Leave</li>
                        <li>Salary</li>
                        <li>Profile</li>
                        <li>Settings</li>
                    </ul>
                </div>
            </section>
        </main>
    );
}
