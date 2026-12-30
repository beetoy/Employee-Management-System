----------------------------Views--------------------------------------

-- Views for Employee Attendance History
CREATE OR ALTER VIEW dbo.vw_EmployeeBasicInfo
AS
SELECT
    id,
    EmployeeName AS name,
    ISNULL(Position, 'Not Specified') AS position
FROM employees;
GO

CREATE OR ALTER VIEW dbo.vw_EmployeeAttendanceHistory
AS
SELECT
    id,
    employee_id,
    CONVERT(VARCHAR(10), CreatedAt, 23) AS [date], -- YYYY-MM-DD
    CONVERT(VARCHAR(8), TimeIn, 108) AS timein,
    CONVERT(VARCHAR(8), TimeOut, 108) AS timeout,
    LOWER(ISNULL(Remarks, '--')) AS remarks,
    LOWER(ISNULL(Status, 'absent')) AS status,
    CreatedAt
FROM attendance;
GO

-- Views for GetAttendanceData
CREATE OR ALTER  VIEW dbo.vw_GetAttendanceData
AS
    SELECT
        a.id,
        e.id AS employee_id,
        e.EmployeeName,
        a.TimeIn,
        a.TimeOut,
        a.Status,
        a.Createdat
FROM employees e
LEFT JOIN attendance a
    ON a.employee_id = e.id;
GO

--Views for Dashboard
CREATE OR ALTER VIEW vw_EmployeesBase
AS
SELECT
    EmployeeName,
    EmployeeStatus,
    EmployeeType,
    Department,
    StartDate,
    DateofBirth
FROM employees;
GO

CREATE OR ALTER VIEW vw_AttendanceDaily
AS
SELECT
    CAST(Createdat AS DATE) AS AttendanceDate,
    Status
FROM attendance;
GO

CREATE OR ALTER VIEW vw_PayrollStatus
AS
SELECT
    PayrollStatus
FROM payroll;
GO

-- Views for Employee List

-- Views for payroll
CREATE OR ALTER VIEW dbo.vw_PayrollWithEmployee
AS
SELECT
    p.id AS payroll_id,
    p.employee_id,
    e.EmployeeName AS name,
    e.Position AS position,
    e.Department AS department,
    e.EmployeeStatus AS employeeStatus,
    ISNULL(p.DailyRate, 0) AS dailyRate,
    ISNULL(p.DaysWorked, 0) AS daysWorked,
    ISNULL(p.OtHoursRegular, 0) AS otRegular,
    ISNULL(p.OtHoursRegularHoliday, 0) AS otRegularHoliday,
    ISNULL(p.OtHoursSpecialWorkingHoliday, 0) AS otSpecialWorkingHoliday,
    ISNULL(p.OtHoursSpecialNonWorkingHoliday, 0) AS otSpecialNonWorkingHoliday,
    ISNULL(p.UndertimeMinutes, 0) AS undertimeMinutes,
    ISNULL(p.[13thMonthPay], 0) AS thirteenthMonthPay,
    ISNULL(p.PayrollStatus, 'pending') AS status,
    p.PeriodStart,
    p.PeriodEnd,
    p.BaseSalary,
    p.OvertimePay,
    p.UndertimeDeduction,
    p.SssContribution,
    p.PhilhealthContribution,
    p.PagibigContribution,
    p.WithholdingTax,
    p.GrossPay,
    p.TotalDeductions,
    p.NetPay,
    p.CreatedAt,
    p.UpdatedAt
FROM payroll p
INNER JOIN employees e ON e.id = p.employee_id;
GO

-- Views for Holidays
CREATE OR ALTER VIEW dbo.vw_ActiveHolidays
AS
SELECT
    id,
    HolidayName,
    HolidayMonth,
    HolidayDay,
    IsMovable,
    WeekOfMonth,
    DayOfWeek,
    HolidayType,
    IsActive,
    CreatedAt
FROM holidays
WHERE IsActive = 1;
GO