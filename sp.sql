----------------------------SP--------------------------------------

-- Stored Procedure for Admin Login Validation
CREATE OR ALTER PROCEDURE sp_Admin
    @Email NVARCHAR(255)
AS
BEGIN
    SELECT * FROM admin WHERE LOWER(email) = LOWER(@Email)
END

CREATE OR ALTER PROCEDURE sp_GetDashboardData
    @Today DATE
AS
BEGIN
    SET NOCOUNT ON;

    -- 1) Overview
    SELECT 
        COUNT(*) AS totalEmployees,
        SUM(CASE WHEN EmployeeStatus = 'Active' THEN 1 ELSE 0 END) AS activeEmployees,
        SUM(CASE WHEN EmployeeStatus = 'On-Leave' THEN 1 ELSE 0 END) AS onLeave,
        SUM(CASE WHEN StartDate >= DATEADD(DAY, -30, @Today) THEN 1 ELSE 0 END) AS newHires
    FROM vw_EmployeesBase;

    -- 2) Attendance summary (today only) - returns percentages
    -- Present, Late, and Absent based on Status field
    SELECT 
        CAST(
            CASE 
                WHEN COUNT(*) = 0 THEN 0 
                ELSE ROUND(SUM(CASE WHEN LOWER(Status) = 'present' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1)
            END AS DECIMAL(5,1)
        ) AS present,
        CAST(
            CASE 
                WHEN COUNT(*) = 0 THEN 0 
                ELSE ROUND(SUM(CASE WHEN LOWER(Status) = 'absent' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1)
            END AS DECIMAL(5,1)
        ) AS absent,
        CAST(
            CASE 
                WHEN COUNT(*) = 0 THEN 0 
                ELSE ROUND(SUM(CASE WHEN LOWER(Status) = 'late' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1)
            END AS DECIMAL(5,1)
        ) AS late
    FROM attendance
    WHERE CAST(Createdat AS DATE) = @Today;

    -- 3) Payroll summary (current period only) - returns percentages
    SELECT 
        CAST(
            CASE 
                WHEN COUNT(*) = 0 THEN 0 
                ELSE ROUND(SUM(CASE WHEN LOWER(PayrollStatus) = 'processed' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1)
            END AS DECIMAL(5,1)
        ) AS processed,
        CAST(
            CASE 
                WHEN COUNT(*) = 0 THEN 0 
                ELSE ROUND(SUM(CASE WHEN LOWER(PayrollStatus) = 'pending' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1)
            END AS DECIMAL(5,1)
        ) AS pending
    FROM payroll
    WHERE @Today BETWEEN PeriodStart AND PeriodEnd;

    -- 4) Employment types
    SELECT 
        EmployeeType AS type,
        COUNT(*) AS count
    FROM vw_EmployeesBase
    WHERE EmployeeType IS NOT NULL AND EmployeeType <> '' 
    GROUP BY EmployeeType;

    -- 5) Departments
    SELECT 
        Department AS name,
        COUNT(*) AS count
    FROM vw_EmployeesBase
    WHERE Department IS NOT NULL AND Department <> '' 
    GROUP BY Department;

    -- 6) Upcoming birthdays
    SELECT
        EmployeeName AS name,
        Department AS department,
        DateofBirth
    FROM vw_EmployeesBase
    WHERE DateofBirth IS NOT NULL
        AND DATEFROMPARTS(YEAR(@Today), MONTH(DateofBirth), DAY(DateofBirth))
          BETWEEN @Today AND DATEADD(DAY, 30, @Today)
    ORDER BY MONTH(DateofBirth), DAY(DateofBirth);
END;
GO


-- Stored Procedure for Fetching Employees with Salary
CREATE OR ALTER PROCEDURE sp_FetchEmployees
AS
BEGIN
    SELECT 
        e.*, 
        ISNULL((SELECT TOP 1 DailyRate FROM payroll WHERE employee_id = e.id ORDER BY id DESC), 0) AS DailyRate
    FROM employees e 
    ORDER BY e.id DESC
END

-- Stored Procedure for Adding Employee
CREATE OR ALTER PROCEDURE sp_AddEmployee
    @EmployeeName NVARCHAR(255),
    @DateofBirth DATE = NULL,
    @Address NVARCHAR(255) = NULL,
    @Gender NVARCHAR(10) = NULL,
    @ContactNumber NVARCHAR(15) = NULL,
    @Email NVARCHAR(255) = NULL,
    @EmergencyName NVARCHAR(255),
    @Relationship NVARCHAR(20) = NULL,
    @EmergencyContactNumber NVARCHAR(15) = NULL,
    @Department NVARCHAR(50) = NULL,
    @Position NVARCHAR(50) = NULL,
    @StartDate DATE = NULL,
    @EmployeeType NVARCHAR(50) = NULL,
    @EmployeeStatus NVARCHAR(20) = NULL,
    @Benefits NVARCHAR(255) = NULL,
    @DailyRate DECIMAL(10,2) = 0
AS
BEGIN
    DECLARE @EmployeeId INT
    
    INSERT INTO employees
    (EmployeeName, DateofBirth, Address, Gender, ContactNumber, Email,
     EmergencyName, Relationship, EmergencyContactNumber,
     Department, Position, StartDate, EmployeeType, EmployeeStatus, Benefits, Createdat)
    VALUES (@EmployeeName, @DateofBirth, @Address, @Gender, @ContactNumber, @Email,
            @EmergencyName, @Relationship, @EmergencyContactNumber,
            @Department, @Position, @StartDate, @EmployeeType, @EmployeeStatus, @Benefits, GETDATE())
    
    SET @EmployeeId = SCOPE_IDENTITY()
    
    INSERT INTO payroll (employee_id, PeriodStart, PeriodEnd, DailyRate, BaseSalary, PayrollStatus, CreatedAt) 
    VALUES (@EmployeeId, CAST(GETDATE() AS DATE), CAST(GETDATE() AS DATE), ISNULL(@DailyRate, 0), 0, 'pending', GETDATE())
    
    SELECT @EmployeeId AS id
END

-- Stored Procedure for Updating Employee
CREATE OR ALTER PROCEDURE sp_UpdateEmployee
    @Id INT,
    @EmployeeName NVARCHAR(255),
    @DateofBirth DATE = NULL,
    @Address NVARCHAR(255) = NULL,
    @Gender NVARCHAR(10) = NULL,
    @ContactNumber NVARCHAR(15) = NULL,
    @Email NVARCHAR(255) = NULL,
    @EmergencyName NVARCHAR(255),
    @Relationship NVARCHAR(20) = NULL,
    @EmergencyContactNumber NVARCHAR(15) = NULL,
    @Department NVARCHAR(50) = NULL,
    @Position NVARCHAR(50) = NULL,
    @StartDate DATE = NULL,
    @EmployeeType NVARCHAR(50) = NULL,
    @EmployeeStatus NVARCHAR(20) = NULL,
    @Benefits NVARCHAR(255) = NULL,
    @DailyRate DECIMAL(10,2) = 0
AS
BEGIN
    UPDATE employees SET
        EmployeeName = @EmployeeName,
        DateofBirth = @DateofBirth,
        Address = @Address,
        Gender = @Gender,
        ContactNumber = @ContactNumber,
        Email = @Email,
        EmergencyName = @EmergencyName,
        Relationship = @Relationship,
        EmergencyContactNumber = @EmergencyContactNumber,
        Department = @Department,
        Position = @Position,
        StartDate = @StartDate,
        EmployeeType = @EmployeeType,
        EmployeeStatus = @EmployeeStatus,
        Benefits = @Benefits
    WHERE id = @Id
    
    UPDATE payroll SET DailyRate = ISNULL(@DailyRate, 0) WHERE employee_id = @Id
    
    IF @@ROWCOUNT = 0
    BEGIN
        INSERT INTO payroll (employee_id, PeriodStart, PeriodEnd, DailyRate, BaseSalary, PayrollStatus, CreatedAt) 
        VALUES (@Id, CAST(GETDATE() AS DATE), CAST(GETDATE() AS DATE), ISNULL(@DailyRate, 0), 0, 'pending', GETDATE())
    END
END

-- Stored Procedure for Deleting Employee
CREATE OR ALTER PROCEDURE sp_DeleteEmployee
    @Id INT
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION
        
        DELETE FROM attendance WHERE employee_id = @Id
        DELETE FROM payroll WHERE employee_id = @Id
        DELETE FROM employees WHERE id = @Id
        
        COMMIT TRANSACTION
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION
        THROW
    END CATCH
END

-- Stored Procedures for Attendance

-- Stored Procedure for Employee Attendance History
CREATE OR ALTER PROCEDURE dbo.sp_GetEmployeeAttendanceHistory
    @EmployeeId INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Employee info
    SELECT
        id,
        name,
        position
    FROM dbo.vw_EmployeeBasicInfo
    WHERE id = @EmployeeId;

    -- Attendance history
    SELECT
        id,
        [date],
        timein,
        timeout,
        remarks,
        status
    FROM dbo.vw_EmployeeAttendanceHistory
    WHERE employee_id = @EmployeeId
    ORDER BY CreatedAt DESC;
END;
GO

-- Get Today's Attendance
CREATE OR ALTER PROCEDURE sp_GetTodaysAttendance
    @Date DATE
AS
BEGIN
    SELECT a.id, a.employee_id, a.TimeIn, a.TimeOut, a.OverTime, a.TotalTime, a.Remarks, a.Status, a.Createdat, e.EmployeeName 
    FROM attendance a 
    JOIN employees e ON a.employee_id = e.id 
    WHERE CAST(a.Createdat AS DATE) = @Date 
    ORDER BY a.id DESC
END

-- Get Employee Attendance for a specific date
CREATE OR ALTER PROCEDURE sp_GetEmployeeAttendance
    @EmployeeId INT,
    @Date DATE
AS
BEGIN
    SELECT TimeIn, TimeOut 
    FROM attendance WITH (UPDLOCK, ROWLOCK) 
    WHERE employee_id = @EmployeeId AND CAST(Createdat AS DATE) = @Date
END

-- Get Recent Attendance
CREATE OR ALTER PROCEDURE sp_GetRecentAttendance
AS
BEGIN
    SELECT TOP 10 a.id, a.employee_id, a.TimeIn, a.TimeOut, a.Createdat, e.EmployeeName 
    FROM attendance a 
    LEFT JOIN employees e ON a.employee_id = e.id 
    ORDER BY a.id DESC
END

-- Get Employee by ID
CREATE OR ALTER PROCEDURE sp_GetEmployee
    @EmployeeId INT
AS
BEGIN
    SELECT * FROM employees WHERE id = @EmployeeId
END

-- Get Attendance for Update (with lock)
CREATE OR ALTER PROCEDURE sp_GetAttendanceForUpdate
    @EmployeeId INT,
    @Date DATE
AS
BEGIN
    SELECT * FROM attendance WITH (UPDLOCK, ROWLOCK) 
    WHERE employee_id = @EmployeeId AND CAST(Createdat AS DATE) = @Date
END

-- Update Attendance TimeOut
CREATE OR ALTER PROCEDURE sp_UpdateAttendanceTimeOut
    @EmployeeId INT,
    @Date DATE,
    @TimeOut TIME,
    @TotalTime TIME,
    @OverTime TIME,
    @Remarks NVARCHAR(50)
AS
BEGIN
    UPDATE attendance 
    SET TimeOut = @TimeOut, TotalTime = @TotalTime, OverTime = @OverTime, Remarks = @Remarks 
    WHERE employee_id = @EmployeeId AND CAST(Createdat AS DATE) = @Date
END

-- Insert Attendance TimeIn
CREATE OR ALTER PROCEDURE sp_InsertAttendanceTimeIn
    @EmployeeId INT,
    @TimeIn TIME,
    @Remarks NVARCHAR(50),
    @Status NVARCHAR(50),
    @Date DATE
AS
BEGIN
    INSERT INTO attendance (employee_id, TimeIn, Remarks, Status, Createdat) 
    VALUES (@EmployeeId, @TimeIn, @Remarks, @Status, @Date)
END

-- Stored Procedure for Getting Attendance Data with Calculations
CREATE OR ALTER PROCEDURE dbo.sp_GetAttendanceData
    @SelectedDate DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;

    IF @SelectedDate IS NULL
        SET @SelectedDate = CAST(GETDATE() AS DATE);
    
    DECLARE @STANDARD_WORK_HOURS INT = 9;

    DECLARE @AttendanceTable TABLE (
        id INT,
        employee_id INT,
        name NVARCHAR(255),
        timein NVARCHAR(10),
        timeout NVARCHAR(10),
        overtime NVARCHAR(10),
        totaltime NVARCHAR(20),
        remarks NVARCHAR(50),
        status NVARCHAR(50),
        date NVARCHAR(10)
    );

    DECLARE attendance_cursor CURSOR FOR
        SELECT
            id, employee_id, EmployeeName, timein, timeout, status, Createdat
        FROM vw_GetAttendanceData
        WHERE CAST(Createdat AS DATE) = @SelectedDate
        ORDER BY Createdat DESC, id DESC;


    DECLARE @id INT, @employee_id INT, @EmployeeName NVARCHAR(255), @TimeIn TIME, @TimeOut TIME, @Status NVARCHAR(50), @Createdat DATE;

    OPEN attendance_cursor;
    FETCH NEXT FROM attendance_cursor INTO @id, @employee_id, @EmployeeName, @TimeIn, @TimeOut, @Status, @Createdat;

    WHILE @@FETCH_STATUS = 0
    BEGIN
        -- Calculate
        DECLARE @timein_str NVARCHAR(10) = CASE WHEN @TimeIn IS NOT NULL THEN CONVERT(NVARCHAR(10), @TimeIn, 108) ELSE '--' END; -- HH:MM:SS
        DECLARE @timeout_str NVARCHAR(10) = CASE WHEN @TimeOut IS NOT NULL THEN CONVERT(NVARCHAR(10), @TimeOut, 108) ELSE '--' END;
        DECLARE @totaltime NVARCHAR(20) = '--';
        DECLARE @overtime NVARCHAR(10) = CASE WHEN @TimeIn IS NOT NULL THEN '00:00' ELSE '--' END;
        DECLARE @remarks NVARCHAR(50) = ISNULL(LOWER(@Status), '--');

        IF @TimeIn IS NOT NULL AND @TimeOut IS NOT NULL
        BEGIN
            -- Calculate time diff in seconds
            DECLARE @timeInSeconds INT = DATEPART(HOUR, @TimeIn) * 3600 + DATEPART(MINUTE, @TimeIn) * 60 + DATEPART(SECOND, @TimeIn);
            DECLARE @timeOutSeconds INT = DATEPART(HOUR, @TimeOut) * 3600 + DATEPART(MINUTE, @TimeOut) * 60 + DATEPART(SECOND, @TimeOut);
            DECLARE @timeDiffSeconds INT = @timeOutSeconds - @timeInSeconds;
            IF @timeDiffSeconds < 0
                SET @timeDiffSeconds = @timeDiffSeconds + 86400;
            DECLARE @totalHours DECIMAL(10,2) = @timeDiffSeconds / 3600.0;

            -- Format totaltime
            DECLARE @totalHoursInt INT = FLOOR(@totalHours);
            DECLARE @totalMinutesFloat DECIMAL(10,2) = (@totalHours - @totalHoursInt) * 60;
            DECLARE @totalMinutesInt INT = FLOOR(@totalMinutesFloat);
            SET @totaltime = RIGHT('00' + CAST(@totalHoursInt AS NVARCHAR), 2) + ':' + RIGHT('00' + CAST(@totalMinutesInt AS NVARCHAR), 2);

            -- Overtime
            IF @totalHours > @STANDARD_WORK_HOURS
            BEGIN
                DECLARE @overTimeHours DECIMAL(10,2) = @totalHours - @STANDARD_WORK_HOURS;
                DECLARE @overTimeHoursInt INT = FLOOR(@overTimeHours);
                DECLARE @overTimeMinutesFloat DECIMAL(10,2) = (@overTimeHours - @overTimeHoursInt) * 60;
                DECLARE @overTimeMinutesInt INT = FLOOR(@overTimeMinutesFloat);
                SET @overtime = RIGHT('00' + CAST(@overTimeHoursInt AS NVARCHAR), 2) + ':' + RIGHT('00' + CAST(@overTimeMinutesInt AS NVARCHAR), 2);
            END


            -- Remarks
            DECLARE @totalHoursRounded DECIMAL(10,2) = ROUND(@totalHours, 2);
            IF @totalHoursRounded > @STANDARD_WORK_HOURS
                SET @remarks = 'overtime';
            ELSE IF @totalHoursRounded = @STANDARD_WORK_HOURS
                SET @remarks = 'on-time';
            ELSE
                SET @remarks = 'undertime';

            -- Update the database
            UPDATE attendance SET TotalTime = @totaltime, OverTime = @overtime, Remarks = @remarks WHERE id = @id;
        END
        ELSE IF @TimeIn IS NOT NULL
        BEGIN
            SET @totaltime = 'On-clock';
            SET @remarks = 'on-time';
        END
        ELSE
        BEGIN
            -- No attendance record for this date
            SET @Status = 'absent';
            SET @remarks = 'absent';
        END

        -- Format date
        DECLARE @formattedDate NVARCHAR(10) = CONVERT(NVARCHAR(10), @SelectedDate, 101); -- mm/dd/yyyy

        -- Insert into temp table
        INSERT INTO @AttendanceTable (id, employee_id, name, timein, timeout, overtime, totaltime, remarks, status, date)
        VALUES (ISNULL(@id, 0), @employee_id, ISNULL(@EmployeeName, 'Unknown Employee'), @timein_str, @timeout_str, @overtime, @totaltime, LOWER(@remarks), LOWER(@Status), @formattedDate);

        FETCH NEXT FROM attendance_cursor INTO @id, @employee_id, @EmployeeName, @TimeIn, @TimeOut, @Status, @Createdat;
    END

    CLOSE attendance_cursor;
    DEALLOCATE attendance_cursor;

    -- Insert absent employees
    EXEC sp_MarkAbsentEmployees @Date = @SelectedDate;

    -- Return the data
    SELECT * FROM @AttendanceTable ORDER BY date DESC, id DESC;
END

CREATE OR ALTER PROCEDURE sp_MarkAbsentEmployees
    @Date DATE
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @CurrentDate DATETIME = GETDATE(); 
    DECLARE @Today DATE = CAST(@CurrentDate AS DATE);
    DECLARE @CutoffTime DATETIME = CAST(@Today AS DATETIME) + '18:00:00';

    IF @Date != @Today
    BEGIN
        RETURN;
    END

    IF @CurrentDate < @CutoffTime
    BEGIN
        RETURN;
    END

    INSERT INTO attendance (employee_id, Status, Createdat)
    SELECT 
        e.id,
        'absent',
        @Date
    FROM employees e
    WHERE e.EmployeeStatus = 'Active'
    AND NOT EXISTS (
        SELECT 1 FROM attendance a 
        WHERE a.employee_id = e.id 
        AND CAST(a.Createdat AS DATE) = @Today
        AND a.Createdat < @CutoffTime
    );
END

CREATE OR ALTER PROCEDURE sp_GetPayrollData
    @PeriodStart DATE,
    @PeriodEnd DATE
AS
BEGIN
    SET NOCOUNT ON;

    -- First, ensure payroll records exist for all employees for this period
    INSERT INTO payroll (employee_id, PeriodStart, PeriodEnd, DailyRate, BaseSalary, PayrollStatus, CreatedAt)
    SELECT 
        e.id,
        @PeriodStart,
        @PeriodEnd,
        ISNULL((SELECT TOP 1 DailyRate FROM payroll WHERE employee_id = e.id ORDER BY id DESC), 0),
        0,
        'pending',
        GETDATE()
    FROM employees e
    WHERE NOT EXISTS (
        SELECT 1 FROM payroll p 
        WHERE p.employee_id = e.id 
        AND p.PeriodStart = @PeriodStart 
        AND p.PeriodEnd = @PeriodEnd
    );

    -- Calculate attendance-based values
    WITH AttendanceSummary AS (
        SELECT 
            employee_id,
            COUNT(DISTINCT CAST(Createdat AS DATE)) AS daysWorked,
            ISNULL(SUM(CAST(DATEDIFF(SECOND, '00:00:00', OverTime) AS DECIMAL(10, 2)) / 3600.0), 0) AS otRegular,
            SUM(CASE 
                    WHEN TotalTime IS NOT NULL AND TotalTime < '08:00:00' THEN DATEDIFF(MINUTE, TotalTime, '08:00:00')
                    ELSE 0 
                END) AS undertimeMinutes
        FROM attendance
        WHERE CAST(Createdat AS DATE) BETWEEN @PeriodStart AND @PeriodEnd
            AND TimeIn IS NOT NULL
        GROUP BY employee_id
    )
    
    -- Update payroll records with calculated values
    UPDATE payroll SET
        DaysWorked = CASE WHEN ISNULL(payroll.DaysWorked, 0) = 0 AND ISNULL(att.daysWorked, 0) > 0 THEN att.daysWorked ELSE ISNULL(payroll.DaysWorked, 0) END,
        OtHoursRegular = CASE WHEN ISNULL(payroll.OtHoursRegular, 0) = 0 AND ISNULL(att.otRegular, 0) > 0 THEN att.otRegular ELSE ISNULL(payroll.OtHoursRegular, 0) END,
        UndertimeMinutes = CASE WHEN ISNULL(payroll.UndertimeMinutes, 0) = 0 AND ISNULL(att.undertimeMinutes, 0) > 0 THEN att.undertimeMinutes ELSE ISNULL(payroll.UndertimeMinutes, 0) END,
        BaseSalary = payroll.DailyRate * (CASE WHEN ISNULL(payroll.DaysWorked, 0) = 0 AND ISNULL(att.daysWorked, 0) > 0 THEN att.daysWorked ELSE ISNULL(payroll.DaysWorked, 0) END),
        OvertimePay = (ISNULL(payroll.OtHoursRegular, 0) * (payroll.DailyRate / 8.0) * 1.25) 
                    + (ISNULL(payroll.OtHoursRegularHoliday, 0) * (payroll.DailyRate / 8.0) * 2.6)
                    + (ISNULL(payroll.OtHoursSpecialWorkingHoliday, 0) * (payroll.DailyRate / 8.0) * 1.25)
                    + (ISNULL(payroll.OtHoursSpecialNonWorkingHoliday, 0) * (payroll.DailyRate / 8.0) * 1.69),
        UndertimeDeduction = ((CASE WHEN ISNULL(payroll.UndertimeMinutes, 0) = 0 AND ISNULL(att.undertimeMinutes, 0) > 0 THEN att.undertimeMinutes ELSE ISNULL(payroll.UndertimeMinutes, 0) END) / 60.0) * (payroll.DailyRate / 8.0),
        GrossPay = (payroll.DailyRate * (CASE WHEN ISNULL(payroll.DaysWorked, 0) = 0 AND ISNULL(att.daysWorked, 0) > 0 THEN att.daysWorked ELSE ISNULL(payroll.DaysWorked, 0) END))
                 + ((ISNULL(payroll.OtHoursRegular, 0) * (payroll.DailyRate / 8.0) * 1.25) 
                    + (ISNULL(payroll.OtHoursRegularHoliday, 0) * (payroll.DailyRate / 8.0) * 2.6)
                    + (ISNULL(payroll.OtHoursSpecialWorkingHoliday, 0) * (payroll.DailyRate / 8.0) * 1.25)
                    + (ISNULL(payroll.OtHoursSpecialNonWorkingHoliday, 0) * (payroll.DailyRate / 8.0) * 1.69))
                 + ISNULL(payroll.[13thMonthPay], 0),
        UpdatedAt = GETDATE()
    FROM payroll
    LEFT JOIN AttendanceSummary att ON payroll.employee_id = att.employee_id
    WHERE payroll.PeriodStart = @PeriodStart 
        AND payroll.PeriodEnd = @PeriodEnd
        AND payroll.PayrollStatus = 'pending'
        AND (ISNULL(payroll.DaysWorked, 0) = 0 OR ISNULL(payroll.OtHoursRegular, 0) = 0 OR ISNULL(payroll.UndertimeMinutes, 0) = 0);
    
    -- Calculate contributions and withholding tax based on updated values
    UPDATE payroll SET
        SssContribution = CASE 
            WHEN (BaseSalary * 2) <= 5249.99 THEN 250.00 / 2
            WHEN (BaseSalary * 2) <= 5749.99 THEN 275.00 / 2
            WHEN (BaseSalary * 2) <= 6249.99 THEN 300.00 / 2
            WHEN (BaseSalary * 2) <= 10249.99 THEN 500.00 / 2
            WHEN (BaseSalary * 2) <= 20249.99 THEN 1000.00 / 2
            ELSE 1750.00 / 2 END,
        PhilhealthContribution = (CASE 
            WHEN (BaseSalary * 2) < 10000 THEN 10000 * 0.025
            WHEN (BaseSalary * 2) > 100000 THEN 100000 * 0.025
            ELSE (BaseSalary * 2) * 0.025 END) / 2,
        PagibigContribution = CASE 
            WHEN ((BaseSalary * 2) * 0.02) > 200 THEN 200 / 2
            ELSE ((BaseSalary * 2) * 0.02) / 2 END,
        UpdatedAt = GETDATE()
    WHERE PeriodStart = @PeriodStart 
        AND PeriodEnd = @PeriodEnd
        AND PayrollStatus = 'pending';
    
    -- Calculate withholding tax and final deductions
    UPDATE payroll SET
        WithholdingTax = CASE 
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 20833 THEN 0
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 33333 THEN (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 20833) * 0.15 / 2
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 66667 THEN (1875 + (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 33333) * 0.20) / 2
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 166667 THEN (8541.80 + (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 66667) * 0.25) / 2
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 666667 THEN (33541.80 + (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 166667) * 0.30) / 2
            ELSE (183541.80 + (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 666667) * 0.35) / 2 END,
        TotalDeductions = ISNULL(SssContribution, 0) + ISNULL(PhilhealthContribution, 0) + ISNULL(PagibigContribution, 0) + ISNULL(UndertimeDeduction, 0) + CASE 
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 20833 THEN 0
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 33333 THEN (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 20833) * 0.15 / 2
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 66667 THEN (1875 + (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 33333) * 0.20) / 2
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 166667 THEN (8541.80 + (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 66667) * 0.25) / 2
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 666667 THEN (33541.80 + (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 166667) * 0.30) / 2
            ELSE (183541.80 + (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 666667) * 0.35) / 2 END,
        NetPay = GrossPay - (ISNULL(SssContribution, 0) + ISNULL(PhilhealthContribution, 0) + ISNULL(PagibigContribution, 0) + ISNULL(UndertimeDeduction, 0) + CASE 
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 20833 THEN 0
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 33333 THEN (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 20833) * 0.15 / 2
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 66667 THEN (1875 + (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 33333) * 0.20) / 2
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 166667 THEN (8541.80 + (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 66667) * 0.25) / 2
            WHEN (GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2 <= 666667 THEN (33541.80 + (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 166667) * 0.30) / 2
            ELSE (183541.80 + (((GrossPay - ISNULL(SssContribution, 0) - ISNULL(PhilhealthContribution, 0) - ISNULL(PagibigContribution, 0) - ISNULL(UndertimeDeduction, 0)) * 2) - 666667) * 0.35) / 2 END),
        UpdatedAt = GETDATE()
    WHERE PeriodStart = @PeriodStart 
        AND PeriodEnd = @PeriodEnd
        AND PayrollStatus = 'pending';
    
    SELECT 
        pve.employee_id AS id,
        pve.name,
        pve.position,
        pve.department AS dept,
        pve.employeeStatus AS empStatus,
        pve.dailyRate,
        pve.daysWorked,
        pve.otRegular,
        pve.otRegularHoliday,
        pve.otSpecialWorkingHoliday,
        pve.otSpecialNonWorkingHoliday,
        pve.undertimeMinutes,
        pve.thirteenthMonthPay,
        pve.status,
        ISNULL(CONVERT(VARCHAR(10), pve.PeriodStart, 23), '') AS periodStart,
        ISNULL(CONVERT(VARCHAR(10), pve.PeriodEnd, 23), '') AS periodEnd,
        pve.payroll_id
    FROM dbo.vw_PayrollWithEmployee pve
    WHERE pve.PeriodStart = @PeriodStart 
        AND pve.PeriodEnd = @PeriodEnd
    ORDER BY pve.employee_id DESC;
END

CREATE OR ALTER PROCEDURE sp_UpdatePayroll
    @DailyRate DECIMAL(18, 2),
    @BaseSalary DECIMAL(18, 2),
    @DaysWorked INT,
    @OtHoursRegular DECIMAL(18, 2),
    @OtHoursRegularHoliday DECIMAL(18, 2),
    @OtHoursSpecialWorkingHoliday DECIMAL(18, 2),
    @OtHoursSpecialNonWorkingHoliday DECIMAL(18, 2),
    @UndertimeMinutes INT,
    @ThirteenthMonthPay DECIMAL(18, 2),
    @PayrollStatus NVARCHAR(50),
    @PayrollId INT
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE payroll SET
        DailyRate = @DailyRate,
        BaseSalary = @BaseSalary,
        DaysWorked = @DaysWorked,
        OtHoursRegular = @OtHoursRegular,
        OtHoursRegularHoliday = @OtHoursRegularHoliday,
        OtHoursSpecialWorkingHoliday = @OtHoursSpecialWorkingHoliday,
        OtHoursSpecialNonWorkingHoliday = @OtHoursSpecialNonWorkingHoliday,
        UndertimeMinutes = @UndertimeMinutes,
        [13thMonthPay] = @ThirteenthMonthPay,
        PayrollStatus = @PayrollStatus,
        UpdatedAt = GETDATE()
    WHERE id = @PayrollId;
END

-- Save payroll edits   
CREATE OR ALTER PROCEDURE sp_SavePayrollEdits
    @PayrollId INT,
    @DailyRate DECIMAL(18, 2),
    @BaseSalary DECIMAL(18, 2),
    @DaysWorked INT,
    @OtHoursRegular DECIMAL(18, 2),
    @OtHoursRegularHoliday DECIMAL(18, 2),
    @OtHoursSpecialWorkingHoliday DECIMAL(18, 2),
    @OtHoursSpecialNonWorkingHoliday DECIMAL(18, 2),
    @OvertimePay DECIMAL(18, 2),
    @UndertimeMinutes INT,
    @UndertimeDeduction DECIMAL(18, 2),
    @SssContribution DECIMAL(18, 2),
    @PhilhealthContribution DECIMAL(18, 2),
    @PagibigContribution DECIMAL(18, 2),
    @WithholdingTax DECIMAL(18, 2),
    @ThirteenthMonthPay DECIMAL(18, 2),
    @GrossPay DECIMAL(18, 2),
    @TotalDeductions DECIMAL(18, 2),
    @NetPay DECIMAL(18, 2)
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE payroll SET
        DailyRate = @DailyRate,
        BaseSalary = @BaseSalary,
        DaysWorked = @DaysWorked,
        OtHoursRegular = @OtHoursRegular,
        OtHoursRegularHoliday = @OtHoursRegularHoliday,
        OtHoursSpecialWorkingHoliday = @OtHoursSpecialWorkingHoliday,
        OtHoursSpecialNonWorkingHoliday = @OtHoursSpecialNonWorkingHoliday,
        OvertimePay = @OvertimePay,
        UndertimeMinutes = @UndertimeMinutes,
        UndertimeDeduction = @UndertimeDeduction,
        SssContribution = @SssContribution,
        PhilhealthContribution = @PhilhealthContribution,
        PagibigContribution = @PagibigContribution,
        WithholdingTax = @WithholdingTax,
        [13thMonthPay] = @ThirteenthMonthPay,
        GrossPay = @GrossPay,
        TotalDeductions = @TotalDeductions,
        NetPay = @NetPay,
        PayrollStatus = 'pending',
        UpdatedAt = GETDATE()
    WHERE id = @PayrollId;
END

-- Get all active holidays
CREATE PROCEDURE sp_GetAllHolidays
AS
BEGIN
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
    FROM dbo.vw_ActiveHolidays
    ORDER BY HolidayMonth ASC, HolidayDay ASC;
END

-- Get holidays for a specific year with computed dates
CREATE OR ALTER PROCEDURE sp_GetHolidaysByYear
    @Year INT
AS
BEGIN
    SELECT 
        id,
        HolidayName,
        CASE 
            WHEN IsMovable = 0 THEN DATEFROMPARTS(@Year, HolidayMonth, HolidayDay)
            ELSE 
                -- Inline movable holiday calculation
                CASE 
                    WHEN WeekOfMonth > 0 THEN
                        -- Positive week number: calculate from start of month
                        DATEADD(WEEK, WeekOfMonth - 1,
                            DATEADD(DAY, (DayOfWeek - DATEPART(WEEKDAY, DATEFROMPARTS(@Year, HolidayMonth, 1)) + 7) % 7,
                                DATEFROMPARTS(@Year, HolidayMonth, 1)))
                    ELSE
                        -- Negative week number: calculate from end of month (last occurrence)
                        DATEADD(DAY, -((DATEPART(WEEKDAY, EOMONTH(DATEFROMPARTS(@Year, HolidayMonth, 1))) - DayOfWeek + 7) % 7),
                            EOMONTH(DATEFROMPARTS(@Year, HolidayMonth, 1)))
                END
        END AS HolidayDate,
        HolidayType,
        IsActive
    FROM dbo.vw_ActiveHolidays
    ORDER BY HolidayMonth ASC, HolidayDay ASC;
END

-- Check if a date is a holiday
CREATE OR ALTER PROCEDURE sp_IsDateHoliday
    @CheckDate DATE
AS
BEGIN
    DECLARE @Year INT = YEAR(@CheckDate);
    DECLARE @Month INT = MONTH(@CheckDate);
    DECLARE @Day INT = DAY(@CheckDate);
    
    SELECT 
        CASE 
            WHEN EXISTS(
                SELECT 1 FROM dbo.vw_ActiveHolidays h
                WHERE HolidayMonth = @Month AND (
                    (IsMovable = 0 AND HolidayDay = @Day) OR
                    (IsMovable = 1 AND @CheckDate = 
                        CASE 
                            WHEN WeekOfMonth > 0 THEN
                                DATEADD(WEEK, WeekOfMonth - 1,
                                    DATEADD(DAY, (DayOfWeek - DATEPART(WEEKDAY, DATEFROMPARTS(@Year, HolidayMonth, 1)) + 7) % 7,
                                        DATEFROMPARTS(@Year, HolidayMonth, 1)))
                            ELSE
                                DATEADD(DAY, -((DATEPART(WEEKDAY, EOMONTH(DATEFROMPARTS(@Year, HolidayMonth, 1))) - DayOfWeek + 7) % 7),
                                    EOMONTH(DATEFROMPARTS(@Year, HolidayMonth, 1)))
                        END)
                )
            ) THEN 1 
            ELSE 0 
        END AS IsHoliday,
        (
            SELECT TOP 1 HolidayName FROM dbo.vw_ActiveHolidays h
            WHERE HolidayMonth = @Month AND (
                (IsMovable = 0 AND HolidayDay = @Day) OR
                (IsMovable = 1 AND @CheckDate = 
                    CASE 
                        WHEN WeekOfMonth > 0 THEN
                            DATEADD(WEEK, WeekOfMonth - 1,
                                DATEADD(DAY, (DayOfWeek - DATEPART(WEEKDAY, DATEFROMPARTS(@Year, HolidayMonth, 1)) + 7) % 7,
                                    DATEFROMPARTS(@Year, HolidayMonth, 1)))
                        ELSE
                            DATEADD(DAY, -((DATEPART(WEEKDAY, EOMONTH(DATEFROMPARTS(@Year, HolidayMonth, 1))) - DayOfWeek + 7) % 7),
                                EOMONTH(DATEFROMPARTS(@Year, HolidayMonth, 1)))
                    END)
            )
        ) AS HolidayName,
        (
            SELECT TOP 1 HolidayType FROM dbo.vw_ActiveHolidays h
            WHERE HolidayMonth = @Month AND (
                (IsMovable = 0 AND HolidayDay = @Day) OR
                (IsMovable = 1 AND @CheckDate = 
                    CASE 
                        WHEN WeekOfMonth > 0 THEN
                            DATEADD(WEEK, WeekOfMonth - 1,
                                DATEADD(DAY, (DayOfWeek - DATEPART(WEEKDAY, DATEFROMPARTS(@Year, HolidayMonth, 1)) + 7) % 7,
                                    DATEFROMPARTS(@Year, HolidayMonth, 1)))
                        ELSE
                            DATEADD(DAY, -((DATEPART(WEEKDAY, EOMONTH(DATEFROMPARTS(@Year, HolidayMonth, 1))) - DayOfWeek + 7) % 7),
                                EOMONTH(DATEFROMPARTS(@Year, HolidayMonth, 1)))
                    END)
            )
        ) AS HolidayType;
END

-- Get holidays within a date range for attendance calculations
CREATE OR ALTER PROCEDURE sp_GetHolidaysInRange
    @StartDate DATE,
    @EndDate DATE
AS
BEGIN
    DECLARE @StartYear INT = YEAR(@StartDate);
    DECLARE @EndYear INT = YEAR(@EndDate);
    DECLARE @Year INT = @StartYear;
    
    DECLARE @HolidayDates TABLE (HolidayDate DATE, HolidayName NVARCHAR(255), HolidayType NVARCHAR(50));
    
    -- Process each year in range
    WHILE @Year <= @EndYear
    BEGIN
        INSERT INTO @HolidayDates
        SELECT 
            CASE 
                WHEN IsMovable = 0 THEN DATEFROMPARTS(@Year, HolidayMonth, HolidayDay)
                ELSE 
                    -- Inline movable holiday calculation
                    CASE 
                        WHEN WeekOfMonth > 0 THEN
                            DATEADD(WEEK, WeekOfMonth - 1,
                                DATEADD(DAY, (DayOfWeek - DATEPART(WEEKDAY, DATEFROMPARTS(@Year, HolidayMonth, 1)) + 7) % 7,
                                    DATEFROMPARTS(@Year, HolidayMonth, 1)))
                        ELSE
                            DATEADD(DAY, -((DATEPART(WEEKDAY, EOMONTH(DATEFROMPARTS(@Year, HolidayMonth, 1))) - DayOfWeek + 7) % 7),
                                EOMONTH(DATEFROMPARTS(@Year, HolidayMonth, 1)))
                    END
            END AS HolidayDate,
            HolidayName,
            HolidayType
        FROM dbo.vw_ActiveHolidays;
        
        SET @Year = @Year + 1;
    END
    
    SELECT 
        HolidayDate,
        HolidayName,
        HolidayType
    FROM @HolidayDates
    WHERE HolidayDate BETWEEN @StartDate AND @EndDate
    ORDER BY HolidayDate ASC;
END