CREATE DATABASE EMS;
GO

USE EMS;
GO

CREATE TABLE admin (
	id INT IDENTITY (1,1) PRIMARY KEY, 
	email NVARCHAR (255) NOT NULL, 
	password NVARCHAR (255) NOT NULL
)

CREATE TABLE employees (
	id INT IDENTITY (1,1) PRIMARY KEY,
	EmployeeName NVARCHAR(255) NOT NULL,
	DateofBirth DATE NOT NULL,
	Address NVARCHAR(255) NOT NULL,
	Gender NVARCHAR(10) NOT NULL,
	ContactNumber NVARCHAR(15) NOT NULL,
	Email NVARCHAR(255) NOT NULL,
	EmergencyName NVARCHAR(255) NOT NULL,
	Relationship NVARCHAR(20) NOT NULL,
	EmergencyContactNumber NVARCHAR(15) NOT NULL,
	Department NVARCHAR(50) NOT NULL,
	Position NVARCHAR(50) NOT NULL,
	StartDate DATE NOT NULL,
	EmployeeType NVARCHAR(50) NOT NULL,
	EmployeeStatus NVARCHAR(20) NOT NULL,
	Benefits NVARCHAR(255) NULL,
    Createdat DATE DEFAULT CAST(GETDATE() AS DATE) NOT NULL
)

CREATE TABLE attendance (
    id INT IDENTITY(1,1) PRIMARY KEY,
    employee_id INT NOT NULL,
    TimeIn TIME NULL,  
    TimeOut TIME NULL,
    OverTime TIME NULL,
    TotalTime TIME NULL, 
    Remarks NVARCHAR(50), 
    Status NVARCHAR(50),  
    Createdat DATE NOT NULL DEFAULT CAST(GETDATE() AS DATE), 
    
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    
    CONSTRAINT UQ_Employee_Date UNIQUE (employee_id, Createdat)
);

CREATE TABLE payroll (
    id INT IDENTITY(1,1) PRIMARY KEY,
    employee_id INT NOT NULL,
    PeriodStart DATE NOT NULL,
    PeriodEnd DATE NOT NULL,
    DailyRate DECIMAL(10,2) NOT NULL,
    BaseSalary DECIMAL(10,2) NULL,
    DaysWorked INT NULL,
    OtHoursRegular DECIMAL(5,2) NULL,
    OtHoursRegularHoliday DECIMAL(5,2) NULL,
    OtHoursSpecialWorkingHoliday DECIMAL(5,2) NULL,
    OtHoursSpecialNonWorkingHoliday DECIMAL(5,2) NULL,
    OvertimePay DECIMAL(10,2) NULL,
    UndertimeMinutes INT NULL,
    UndertimeDeduction DECIMAL(10,2) NULL,
    SssContribution DECIMAL(10,2) NULL,
    PhilhealthContribution DECIMAL(10,2) NULL,
    PagibigContribution DECIMAL(10,2) NULL,
    WithholdingTax DECIMAL(10,2) NULL,
    13thMonthPay DECIMAL(10,2) NULL,
    GrossPay DECIMAL(10,2) NULL,
    TotalDeductions DECIMAL(10,2) NULL,
    NetPay DECIMAL(10,2) NULL,
    PayrollStatus NVARCHAR(20) NULL,
    CreatedAt DATETIME NULL,
    UpdatedAt DATETIME NULL,
    
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

CREATE TABLE holidays (
    id INT IDENTITY(1,1) PRIMARY KEY,
    HolidayName NVARCHAR(255) NOT NULL,
    HolidayMonth INT NOT NULL, -- Month (1-12)
    HolidayDay INT NULL,   
    IsMovable BIT DEFAULT 0, -- 1 if holiday date varies
    WeekOfMonth INT NULL, -- Week number (-1 for last, 1 for first, etc.)
    DayOfWeek INT NULL,  -- Day of week (1=Monday, 7=Sunday)
    HolidayType NVARCHAR(50) NOT NULL, 
    IsActive BIT DEFAULT 1,
    CreatedAt DATE DEFAULT CAST(GETDATE() AS DATE)
);

INSERT INTO admin (
    email, 
    password
)
VALUES (
    'admin@gmail.com', 
    'admin'
);

--Insert Philippine Holidays 
INSERT INTO holidays (HolidayName, HolidayMonth, HolidayDay, IsMovable, WeekOfMonth, DayOfWeek, HolidayType, IsActive)
VALUES
-- Regular Holidays
('New Year''s Day', 1, 1, 0, NULL, NULL, 'Regular Holiday', 1),
('Maundy Thursday', 4, 2, 0, NULL, NULL, 'Regular Holiday', 1),
('Good Friday', 4, 3, 0, NULL, NULL, 'Regular Holiday', 1),
('Araw ng Kagitingan', 4, 9, 0, NULL, NULL, 'Regular Holiday', 1),
('Labor Day', 5, 1, 0, NULL, NULL, 'Regular Holiday', 1),
('Independence Day', 6, 12, 0, NULL, NULL, 'Regular Holiday', 1),
('National Heroes Day', 8, NULL, 1, -1, 2, 'Regular Holiday', 1), -- Last Monday of August
('Bonifacio Day', 11, 30, 0, NULL, NULL, 'Regular Holiday', 1),
('Christmas Day', 12, 25, 0, NULL, NULL, 'Regular Holiday', 1),
('Rizal Day', 12, 30, 0, NULL, NULL, 'Regular Holiday', 1),
-- Special (Non-Working) Days
('Ninoy Aquino Day', 8, 21, 0, NULL, NULL, 'Special Non-Working Day', 1),
('All Saints'' Day', 11, 1, 0, NULL, NULL, 'Special Non-Working Day', 1),
('Feast of the Immaculate Conception of Mary', 12, 8, 0, NULL, NULL, 'Special Non-Working Day', 1),
('Last Day of the Year', 12, 31, 0, NULL, NULL, 'Special Non-Working Day', 1),
('Chinese New Year', 2, 17, 0, NULL, NULL, 'Special Non-Working Day', 1),
('Black Saturday', 4, 4, 0, NULL, NULL, 'Special Non-Working Day', 1),
('All Souls'' Day', 11, 2, 0, NULL, NULL, 'Special Non-Working Day', 1),
('Christmas Eve', 12, 24, 0, NULL, NULL, 'Special Non-Working Day', 1),
-- Special (Working) Day
('EDSA People Power Revolution Anniversary', 2, 25, 0, NULL, NULL, 'Special Working Day', 1);
