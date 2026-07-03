DROP TABLE IF EXISTS salaries;
DROP TABLE IF EXISTS leaves;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS employees;

CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    department VARCHAR(50) NOT NULL,
    position VARCHAR(50) NOT NULL,
    date_joined DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Terminated')),
    salary NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'Admin' CHECK (role IN ('Admin', 'Employee')),
    employee_id INTEGER UNIQUE REFERENCES employees(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE attendance (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    check_in TIME,
    check_out TIME,
    status VARCHAR(20) NOT NULL DEFAULT 'Present' CHECK (status IN ('Present', 'Absent', 'Late', 'Half Day')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (employee_id, date)
);

CREATE TABLE leaves (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    leave_type VARCHAR(50) NOT NULL CHECK (leave_type IN ('Sick', 'Casual', 'Maternity', 'Paternity', 'Unpaid', 'Annual')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CHECK (end_date >= start_date)
);

CREATE TABLE salaries (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
    year INTEGER NOT NULL CHECK (year >= 2000),
    base_salary NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    allowances NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    deductions NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    net_salary NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    payment_status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (payment_status IN ('Paid', 'Pending')),
    payment_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (employee_id, month, year)
);

CREATE INDEX idx_attendance_date ON attendance(date);
CREATE INDEX idx_leaves_dates ON leaves(start_date, end_date);
CREATE INDEX idx_salaries_period ON salaries(year, month);

INSERT INTO employees (first_name, last_name, email, phone, department, position, date_joined, status, salary) VALUES
('John', 'Doe', 'john.doe@example.com', '123-456-7890', 'Engineering', 'Senior Developer', '2023-01-15', 'Active', 8500.00),
('Jane', 'Smith', 'jane.smith@example.com', '987-654-3210', 'HR', 'HR Manager', '2022-06-01', 'Active', 7000.00),
('Bob', 'Johnson', 'bob.johnson@example.com', '555-555-5555', 'Marketing', 'Marketing Specialist', '2024-02-10', 'Active', 5500.00),
('Alice', 'Williams', 'alice.williams@example.com', '444-444-4444', 'Engineering', 'Frontend Developer', '2023-11-01', 'Active', 6500.00),
('Charlie', 'Brown', 'charlie.brown@example.com', '333-333-3333', 'Finance', 'Financial Analyst', '2023-05-20', 'Inactive', 6000.00);

INSERT INTO users (username, password, role, employee_id) VALUES
('admin', '$2b$10$.oHf9QG218NKyJvZGD1gROUcHviz4vJlJlqwBF0oZktbtGFM23cz.', 'Admin', NULL),
('john_doe', '$2b$10$.oHf9QG218NKyJvZGD1gROUcHviz4vJlJlqwBF0oZktbtGFM23cz.', 'Employee', 1),
('jane_smith', '$2b$10$.oHf9QG218NKyJvZGD1gROUcHviz4vJlJlqwBF0oZktbtGFM23cz.', 'Employee', 2);

INSERT INTO attendance (employee_id, date, check_in, check_out, status) VALUES
(1, '2026-06-29', '09:00:00', '17:30:00', 'Present'),
(2, '2026-06-29', '09:15:00', '17:00:00', 'Present'),
(3, '2026-06-29', '10:05:00', '18:00:00', 'Late'),
(4, '2026-06-29', '09:00:00', '13:00:00', 'Half Day'),
(1, '2026-06-30', '08:55:00', NULL, 'Present'),
(2, '2026-06-30', '09:10:00', NULL, 'Present'),
(4, '2026-06-30', '08:58:00', NULL, 'Present');

INSERT INTO leaves (employee_id, leave_type, start_date, end_date, reason, status) VALUES
(3, 'Annual', '2026-06-30', '2026-07-05', 'Family vacation', 'Approved'),
(1, 'Sick', '2026-06-10', '2026-06-11', 'Fever', 'Approved'),
(2, 'Casual', '2026-07-15', '2026-07-16', 'Personal work', 'Pending'),
(4, 'Sick', '2026-06-20', '2026-06-20', 'Dental appointment', 'Approved');

INSERT INTO salaries (employee_id, month, year, base_salary, allowances, deductions, net_salary, payment_status, payment_date) VALUES
(1, 5, 2026, 8500.00, 500.00, 200.00, 8800.00, 'Paid', '2026-05-31'),
(2, 5, 2026, 7000.00, 400.00, 150.00, 7250.00, 'Paid', '2026-05-31'),
(3, 5, 2026, 5500.00, 300.00, 100.00, 5700.00, 'Paid', '2026-05-31'),
(4, 5, 2026, 6500.00, 400.00, 150.00, 6750.00, 'Paid', '2026-05-31'),
(1, 6, 2026, 8500.00, 500.00, 200.00, 8800.00, 'Pending', NULL),
(2, 6, 2026, 7000.00, 400.00, 150.00, 7250.00, 'Pending', NULL);
