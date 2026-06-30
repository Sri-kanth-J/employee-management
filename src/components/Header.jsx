import React from 'react';
import { NavLink } from 'react-router-dom';

export function Header() {
    const [currentDate, setCurrentDate] = React.useState('');

    React.useEffect(() => {
        setCurrentDate(new Date().toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        }));
    }, []);

    return (
        <header className="site-header">
            <div className="brand-block">
                <h1>HR Analytics Pulse</h1>
                <span className="date-display">{currentDate}</span>
            </div>
            <nav className="top-nav" aria-label="Main navigation">
                <NavLink to="/">Dashboard</NavLink>
                <NavLink to="/employees">Employees</NavLink>
                <NavLink to="/attendance">Attendance</NavLink>
                <NavLink to="/leave">Leave</NavLink>
                <NavLink to="/salary">Salary</NavLink>
                <NavLink to="/profile">Profile</NavLink>
                <NavLink to="/settings">Settings</NavLink>
            </nav>
        </header>
    );
}
