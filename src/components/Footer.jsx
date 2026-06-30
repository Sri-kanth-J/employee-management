import React from 'react';
import { Link } from 'react-router-dom';

export function Footer() {
    return (
        <footer className="site-footer">
            <div className="footer-container">
                <div className="footer-section">
                    <h4>Contact Us</h4>
                    <p>HR Department: hr@acmecorp.com</p>
                    <p>Support: +1 (555) 019-2834</p>
                    <p>HQ: 100 Innovation Way, Tech District</p>
                </div>
                <div className="footer-section">
                    <h4>Quick Menu</h4>
                    <Link to="/">Home Dashboard</Link>
                    <Link to="/employees">Employee CRUD</Link>
                    <Link to="/attendance">Attendance</Link>
                    <Link to="/leave">Leave Request</Link>
                    <Link to="/salary">Salary</Link>
                </div>
                <div className="footer-section">
                    <h4>System Status</h4>
                    <p className="status-operational">● All Systems Operational</p>
                    <p>&copy; 2026 Acme Corp. Simple portal build.</p>
                </div>
            </div>
        </footer>
    );
}
