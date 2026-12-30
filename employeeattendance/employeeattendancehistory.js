// Logout button click handler
document.querySelector('.logout-btn').addEventListener('click', function() {
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = '../index.html';
});

// Show employee modal
document.querySelector('.employee-btn').addEventListener('click', function() {
    document.getElementById('employeeModal').style.display = 'flex';
});

// Close employee modal
function closeEmployeeModal() {
    document.getElementById('employeeModal').style.display = 'none';
}

// Confirm employee switch
function confirmEmployee() {
    // Clear session data
    localStorage.clear();
    sessionStorage.clear();
    
    // Redirect to employee page
    window.location.href = '../employee/employee.html';
}

// Close modal when clicking outside
document.getElementById('employeeModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeEmployeeModal();
    }
});

let attendanceData = [
    {
        date: "2025-11-03",
        timeIn: "08:00",
        timeOut: "22:00",
        remarks: "overtime"
    }
];

/*DOM ELEMENTS*/
const tableBody = document.getElementById("attendanceTableBody");
const filterSelect = document.getElementById("filterSelect");


/*RENDER TABLE*/
function renderTable(data) {
    tableBody.innerHTML = "";


    if (data.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align:center; color:#6B7C8F;">
                    No records found
                </td>
            </tr>
        `;
        return;
    }


    data.forEach(record => {
        const row = document.createElement("tr");

        const formattedRemarks = capitalizeFirstLetter(record.remarks);

        row.innerHTML = `
            <td>${record.date}</td>
            <td>${record.timeIn}</td>
            <td>${record.timeOut}</td>
            <td>${formattedRemarks}</td>
        `;
        tableBody.appendChild(row);
    });
}

function capitalizeFirstLetter(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/*FILTER LOGIC*/
filterSelect.addEventListener("change", () => {
    const value = filterSelect.value;


    if (!value || value === "all") {
        renderTable(attendanceData);
        return;
    }

    const filtered = attendanceData.filter(
        record => record.remarks.toLowerCase() === value
    );
    renderTable(filtered);
});

/*INITIAL LOAD */
renderTable(attendanceData);