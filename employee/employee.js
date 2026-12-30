document.querySelector('.admin-btn').addEventListener('click', function() {
    sessionStorage.clear();
    window.location.href = '../index.html';
});

function formatDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
}

function formatTime(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
}

function setDateTitle() {
    const dateTitleElement = document.querySelector('.date-title');
    const today = new Date();
    const formattedDate = formatDate(today);
    const formattedTime = formatTime(today);
    dateTitleElement.innerHTML = `
        <span>${formattedDate}</span>
        <span>${formattedTime}</span>
    `;
}
setInterval(setDateTitle, 1000);

// Attendance data
const attendanceData = [
    {
        id: 1,
        name: "Kim Mingyu",
        timeIn: "",
        timeOut: "",
        remarks: ""
    },
];

// Function to populate the attendance table
function populateAttendanceTable() {
    const tbody = document.getElementById('attendanceBody');
    tbody.innerHTML = '';

    attendanceData.forEach(record => {
        const row = document.createElement('tr');
        
        // Employee Name
        const nameCell = document.createElement('td');
        const nameSpan = document.createElement('span');
        nameSpan.className = 'employee-name';
        nameSpan.textContent = record.name;
        nameCell.appendChild(nameSpan);
        row.appendChild(nameCell);
        
        // Time In
        const timeInCell = document.createElement('td');
        timeInCell.textContent = record.timeIn;
        row.appendChild(timeInCell);
        
        // Time Out
        const timeOutCell = document.createElement('td');
        timeOutCell.textContent = record.timeOut;
        row.appendChild(timeOutCell);
        
        // Remarks
        const remarksCell = document.createElement('td');
        const remarkBadge = document.createElement('span');
        remarkBadge.className = 'remark-badge';
        
        // Determine remark class
        if (record.remarks === 'On-time') {
            remarkBadge.classList.add('remark-ontime');
        } else if (record.remarks === 'Undertime') {
            remarkBadge.classList.add('remark-undertime');
        } else if (record.remarks === 'Overtime') {
            remarkBadge.classList.add('remark-overtime');
        }
        
        remarkBadge.textContent = record.remarks;
        remarksCell.appendChild(remarkBadge);
        row.appendChild(remarksCell);
        
        tbody.appendChild(row);
    });
}

// QR Scanner setup
const qrReader = new Html5Qrcode("qr-reader");

const config = {
    fps: 60,
    qrbox: { width: 250, height: 250 },
    aspectRatio: 1.0
};

let currentScan = 'in';
let scannedEmployeeId = null;

qrReader.start(
    { facingMode: "environment" },
    config,
    (decodedText) => {
        //alert("QR Code Scanned: " + decodedText);
        handleQRCode(decodedText);
    },
    (errorMessage) => {
        // Errors ignored
    }
).catch(err => {
    console.error("Error starting QR scanner:", err);
});

function handleQRCode(employeeId) {
    scannedEmployeeId = parseInt(employeeId, 10);
    console.log(`QR Code Scanned: Employee ID = ${scannedEmployeeId}`);

    const employee = attendanceData.find(emp => emp.id === scannedEmployeeId);
    if (employee) {
        // Display the employee name in the alert
        alert("QR Code Scanned: " + employee.name);

        // Time-In handling
        if (currentScan === 'in') {
            handleTimeIn(employee);
        }
        // Time-Out handling
        else if (currentScan === 'out') {
            handleTimeOut(employee);
        }
    } else {
        alert("Employee not found.");
    }
}
// Function to handle Time-In
function handleTimeIn(employee) {
    const timeIn = new Date();
    const specifiedTime = "08:00";
    const specifiedTimeObj = new Date();
    const [hours, minutes] = specifiedTime.split(":");
    specifiedTimeObj.setHours(hours, minutes, 0, 0);

    let remark = 'On-time';
    if (timeIn > specifiedTimeObj) {
        remark = 'Undertime';
    }

    employee.timeIn = timeIn.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    employee.remarks = remark; 

    // Update the table with new data
    populateAttendanceTable();

    // Change state to "out" for the next scan
    currentScan = 'out';
    alert("Time-In Recorded: " + remark);
}

// Function to handle Time-Out
function handleTimeOut(employee) {
    const timeOut = new Date();
    const timeIn = new Date();
    const timeInString = employee.timeIn;
    const [inHours, inMinutes] = timeInString.split(":");
    timeIn.setHours(inHours, inMinutes, 0, 0);

    const timeDiff = (timeOut - timeIn) / (1000 * 60);
    let remark = 'On-time';
    let overtime = 0;

    // Check if it's overtime or undertime
    if (timeDiff > 480) { // 480 minutes = 8 hours (regular workday)
        overtime = timeDiff - 480;
        remark = 'Overtime';
    } else if (timeDiff < 480) {
        remark = 'Undertime';
    }

    // Update the attendance record with Time-Out and remark
    employee.timeOut = timeOut.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    employee.remarks = remark;

    populateAttendanceTable();

    currentScan = 'in';
    alert("Time-Out Recorded: " + remark + " (Overtime: " + overtime + " minutes)");
}

populateAttendanceTable();
setDateTitle();