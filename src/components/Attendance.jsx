import React from 'react';
import '../attendance.css';

export function Attendance() {
    const [employeeId, setEmployeeId] = React.useState('');
    const [isPresent, setIsPresent] = React.useState(false);
    const [statusBadge, setStatusBadge] = React.useState('Mark Absent');
    const [badgeClass, setBadgeClass] = React.useState('off');
    const [feedback, setFeedback] = React.useState('');
    const [showFeedback, setShowFeedback] = React.useState(false);

    const handleToggleChange = (e) => {
        const checked = e.target.checked;
        setIsPresent(checked);
        if (checked) {
            setStatusBadge('Mark Present');
            setBadgeClass('on');
        } else {
            setStatusBadge('Mark Absent');
            setBadgeClass('off');
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!employeeId.trim()) {
            setFeedback('Please enter Employee ID');
            setShowFeedback(true);
            setTimeout(() => setShowFeedback(false), 4000);
            return;
        }

        const timestamp = new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });

        const newLogEntry = {
            id: employeeId,
            status: isPresent ? 'Present' : 'Absent',
            time: timestamp
        };

        // Read existing logs from localStorage
        let activeLogs = JSON.parse(localStorage.getItem('todaysLogs')) || [];

        // Add new entry to the beginning
        activeLogs.unshift(newLogEntry);
        localStorage.setItem('todaysLogs', JSON.stringify(activeLogs));

        // Show success message
        setFeedback(`Success: Logged ${employeeId} as ${newLogEntry.status}!`);
        setShowFeedback(true);

        // Reset form
        setEmployeeId('');
        setIsPresent(false);
        setStatusBadge('Mark Absent');
        setBadgeClass('off');

        // Hide feedback after 4 seconds
        setTimeout(() => setShowFeedback(false), 4000);
    };

    return (
        <main className="single-column-layout">
            <section className="form-wrapper">
                <div className="card attendance-box">
                    <h2>Attendance Submission</h2>
                    <p className="about-text">Please verify your identities below to mark your daily tracking log accurately.</p>

                    <form id="attendance-form" className="portal-form" onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label htmlFor="employee-id">Employee Identification Number</label>
                            <input
                                type="text"
                                id="employee-id"
                                placeholder="e.g. EMP-2026-89"
                                value={employeeId}
                                onChange={(e) => setEmployeeId(e.target.value)}
                                required
                                autoComplete="off"
                            />
                        </div>

                        <div id="status-badge" className={`status-badge ${badgeClass}`}>
                            {statusBadge}
                        </div>

                        <label className="switch">
                            <input
                                type="checkbox"
                                id="attendance-toggle"
                                checked={isPresent}
                                onChange={handleToggleChange}
                            />
                            <span className="slider"></span>
                        </label>
                        <p className="toggle-hint">Slide right to confirm Present status</p>

                        <button type="submit" className="submit-btn">Submit Log Entry</button>
                    </form>

                    {showFeedback && (
                        <div className={`feedback-msg ${showFeedback ? 'success' : 'hidden'}`}>
                            {feedback}
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}
