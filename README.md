# Employee Management System

A small PHP and JavaScript employee management interface backed by Microsoft SQL Server. The project contains pages for employee records, attendance, payroll, and a dashboard.

## Requirements

- PHP 8.x with the Microsoft `sqlsrv` extension enabled
- Microsoft SQL Server (SQL Server Express works for local development)
- SQL Server Management Studio (SSMS), or another way to execute the included SQL scripts

## Local setup

1. Clone the repository and open its folder in a terminal.
2. In SSMS, execute `db.sql` to create the `EMS` database and seed the sample admin and holiday rows.
3. Select the `EMS` database and execute `vw.sql`, then `sp.sql`.
4. Configure the database connection. The defaults in `connection.php` target `localhost\SQLEXPRESS` and database `EMS`. Override them with environment variables if needed:

   ```powershell
   $env:EMS_DB_SERVER = 'localhost\SQLEXPRESS'
   $env:EMS_DB_DATABASE = 'EMS'
   # Optional: set these only when using SQL Server authentication
   $env:EMS_DB_USERNAME = 'your-sql-login'
   $env:EMS_DB_PASSWORD = 'your-password'
   ```

   When username and password are omitted, the SQLSRV driver uses the current Windows account when the SQL Server and driver are configured for it. Do not put real credentials in source control.

5. Confirm PHP can load SQLSRV:

   ```powershell
   php -m | Select-String sqlsrv
   ```

6. Start PHP's development server from the repository root:

   ```powershell
   php -S localhost:8000
   ```

7. Visit <http://localhost:8000>.

The seed login in `db.sql` is `admin@gmail.com` with password `admin`. It is for local demonstration only. The current login implementation stores and compares the password as plain text and does not enforce a server-side authenticated session; do not deploy this application with real employee data until authentication and authorization are replaced.

## Project layout

| Path | Purpose |
| --- | --- |
| `index.html`, `index.js`, `index.php` | Login interface and PHP login handler |
| `connection.php` | SQL Server connection settings |
| `employee/`, `employeelist/` | Employee entry and list pages |
| `attendance/`, `employeeattendance/` | Attendance and attendance history pages |
| `payroll/` | Payroll interface |
| `dashboard/` | Dashboard page |
| `db.sql` | Database, tables, and sample seed data |
| `vw.sql`, `sp.sql` | SQL Server views and stored procedures |

Several non-login screens currently use sample data in their JavaScript rather than reading and writing SQL Server records. See the repository issues or contribute API endpoints to connect those screens to the database.

## Contributing

Open an issue for bugs or proposed changes, then submit a pull request with a focused description of the change. Never commit database credentials, real employee information, or production data.
