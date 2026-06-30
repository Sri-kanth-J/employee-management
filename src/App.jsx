import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Dashboard } from './components/Dashboard';
import { Attendance } from './components/Attendance';
import { ModulePage } from './components/ModulePage';
import './App.css';

function App() {
    return (
        <BrowserRouter>
            <div className="app-shell">
                <Header />
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/employees" element={<Dashboard />} />
                    <Route path="/attendance" element={<Attendance />} />
                    <Route
                        path="/leave"
                        element={<ModulePage title="Leave" description="A simple leave tracking area for requests, approvals, and balances." items={['Request leave', 'Review approvals', 'Track balances']} />}
                    />
                    <Route
                        path="/salary"
                        element={<ModulePage title="Salary" description="A clean salary module for pay runs, allowances, and deductions." items={['Monthly pay slips', 'Allowance summary', 'Deduction review']} />}
                    />
                    <Route
                        path="/profile"
                        element={<ModulePage title="Profile" description="Employee profile details, contact data, and role information." items={['Personal details', 'Job info', 'Contact profile']} />}
                    />
                    <Route
                        path="/settings"
                        element={<ModulePage title="Settings" description="Basic account settings and preferences for the portal." items={['Account preferences', 'Notification toggles', 'Theme controls']} />}
                    />
                </Routes>
                <Footer />
            </div>
        </BrowserRouter>
    );
}

export default App;
