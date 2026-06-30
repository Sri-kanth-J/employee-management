import React from 'react';

const STORAGE_KEY = 'employeeRecords';

const seedEmployees = [
    { id: 1, name: 'Asha Patel', department: 'HR', role: 'Manager', status: 'Active' },
    { id: 2, name: 'Daniel Kim', department: 'Finance', role: 'Analyst', status: 'Active' },
    { id: 3, name: 'Maria Lopez', department: 'Operations', role: 'Coordinator', status: 'Inactive' }
]

function readEmployees() {
    try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(stored) && stored.length > 0 ? stored : seedEmployees;
    } catch {
        return seedEmployees;
    }
}

export function EmployeeCrud() {
    const [employees, setEmployees] = React.useState([]);
    const [formData, setFormData] = React.useState({ name: '', department: '', role: '', status: 'Active' });
    const [editingId, setEditingId] = React.useState(null);
    const [message, setMessage] = React.useState('');

    React.useEffect(() => {
        setEmployees(readEmployees());
    }, []);

    React.useEffect(() => {
        if (employees.length > 0) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
        }
    }, [employees]);

    function handleChange(event) {
        const { name, value } = event.target;
        setFormData((current) => ({ ...current, [name]: value }));
    }

    function resetForm() {
        setFormData({ name: '', department: '', role: '', status: 'Active' });
        setEditingId(null);
    }

    function handleSubmit(event) {
        event.preventDefault();

        if (!formData.name.trim() || !formData.department.trim() || !formData.role.trim()) {
            setMessage('Please fill in name, department, and role.');
            return;
        }

        if (editingId) {
            setEmployees((current) =>
                current.map((employee) =>
                    employee.id === editingId ? { ...employee, ...formData } : employee
                )
            );
            setMessage(`Updated ${formData.name}.`);
        } else {
            const newEmployee = {
                id: Date.now(),
                ...formData
            };
            setEmployees((current) => [newEmployee, ...current]);
            setMessage(`Added ${formData.name}.`);
        }

        resetForm();
    }

    function handleEdit(employee) {
        setEditingId(employee.id);
        setFormData({
            name: employee.name,
            department: employee.department,
            role: employee.role,
            status: employee.status
        });
        setMessage(`Editing ${employee.name}.`);
    }

    function handleDelete(employeeId) {
        const selectedEmployee = employees.find((employee) => employee.id === employeeId);
        if (!selectedEmployee) {
            return;
        }

        const shouldDelete = window.confirm(`Delete ${selectedEmployee.name}?`);
        if (!shouldDelete) {
            return;
        }

        setEmployees((current) => current.filter((employee) => employee.id !== employeeId));
        setMessage(`Deleted ${selectedEmployee.name}.`);

        if (editingId === employeeId) {
            resetForm();
        }
    }

    return (
        <section className="card crud-card" id="employees-section">
            <h2>Employee CRUD</h2>
            <p className="about-text">Add, update, view, and delete employees from one compact screen.</p>

            <form onSubmit={handleSubmit}>
                <div className="crud-form-grid">
                    <div className="field-group">
                        <label htmlFor="employee-name">Employee Name</label>
                        <input
                            id="employee-name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Asha Patel"
                        />
                    </div>

                    <div className="field-group">
                        <label htmlFor="employee-department">Department</label>
                        <input
                            id="employee-department"
                            name="department"
                            value={formData.department}
                            onChange={handleChange}
                            placeholder="HR"
                        />
                    </div>

                    <div className="field-group">
                        <label htmlFor="employee-role">Role</label>
                        <input
                            id="employee-role"
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            placeholder="Manager"
                        />
                    </div>

                    <div className="field-group">
                        <label htmlFor="employee-status">Status</label>
                        <select id="employee-status" name="status" value={formData.status} onChange={handleChange}>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>
                </div>

                <div className="form-actions">
                    <button type="submit" className="button">
                        {editingId ? 'Update Employee' : 'Add Employee'}
                    </button>
                    <button type="button" className="button-secondary" onClick={resetForm}>
                        Clear Form
                    </button>
                </div>
            </form>

            {message ? <div className="feedback-bar">{message}</div> : null}

            <div className="table-wrap">
                <table className="simple-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Department</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {employees.length > 0 ? (
                            employees.map((employee) => (
                                <tr key={employee.id}>
                                    <td>{employee.name}</td>
                                    <td>{employee.department}</td>
                                    <td>{employee.role}</td>
                                    <td>
                                        <span className={`pill ${employee.status === 'Active' ? 'active' : ''}`}>
                                            {employee.status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="row-actions">
                                            <button type="button" className="button-secondary" onClick={() => handleEdit(employee)}>
                                                Edit
                                            </button>
                                            <button type="button" className="button-danger" onClick={() => handleDelete(employee.id)}>
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5">No employees yet. Add one above.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}