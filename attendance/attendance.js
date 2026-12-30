const currentPage = window.location.pathname.split('/').pop();
document.querySelectorAll('.nav-item').forEach(link => {
    if (link.href.endsWith(currentPage)) {
        link.classList.add('active');
    }
});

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

// Sample Data 
const attendanceData = [
    {
        name: "Kim Mingyu",
        timein: "08:00",
        timeout: "22:00",
        overtime: "1",
        totaltime: "14",
        remarks: "overtime",
        status: "present"
    }
]

let currentFilter = 'all';

function formatDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = String(date.getFullYear());
    return `${month}/${day}/${year}`;
}

// Update stats
function updateStats(data) {
    const present = data.filter(emp => emp.status.toLowerCase() === 'present').length;
    const late = data.filter(emp => emp.status.toLowerCase() === 'late').length;
    const absent = data.filter(emp => emp.status.toLowerCase() === 'absent').length;

    // Get all stat-number elements in order
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length >= 3) {
        statNumbers[0].textContent = present;      
        statNumbers[1].textContent = late;  
        statNumbers[2].textContent = absent;   
    }
}

// Render table
function renderTable(data) {
    const tbody = document.getElementById('attendance-table');
    
    if (!tbody) {
        console.error('Table body not found');
        return;
    }
    
    const emptyState = tbody.querySelector('.empty-state');
    const dataRows = tbody.querySelectorAll('.data-row');
    
    // Remove existing data rows
    dataRows.forEach(row => row.remove());
    
    // Always explicitly set empty state visibility
    if (data.length === 0) {
        if (emptyState) {
            emptyState.style.display = 'table-row';
            emptyState.style.visibility = 'visible';
        }
        return;
    } else {
        if (emptyState) {
            emptyState.style.display = 'none';
            emptyState.style.visibility = 'hidden';
        }
    }
    
    // Add data rows
    data.forEach(employee => {
        const row = document.createElement('tr');
        row.className = 'data-row';
        
        const remarkClass = employee.remarks === 'on-time' ? 'status-on-time' : employee.remarks === 'undertime' ? 'status-undertime' : 'status-overtime';
        const remarkText = employee.remarks.charAt(0).toUpperCase() + employee.remarks.slice(1).replace(/\s/g, "-");
        
        // Employee Name
        const nameCell = document.createElement('td');
        nameCell.className = 'employee-name';
        nameCell.textContent = employee.name;
        row.appendChild(nameCell);
        
        // Time-in
        const timeinCell = document.createElement('td');
        timeinCell.textContent = employee.timein;
        row.appendChild(timeinCell);
        
        // Time-out
        const timeoutCell = document.createElement('td');
        timeoutCell.textContent = employee.timeout;
        row.appendChild(timeoutCell);
        
        // Overtime
        const overtimeCell = document.createElement('td');
        overtimeCell.textContent = `${employee.overtime} Hour/s`;
        row.appendChild(overtimeCell);
        
        // Total Time
        const totaltimeCell = document.createElement('td');
        totaltimeCell.textContent = `${employee.totaltime} Hour/s`;
        row.appendChild(totaltimeCell);
        
        // Remarks
        const remarkCell = document.createElement('td');
        const remarkBadge = document.createElement('span');
        remarkBadge.className = `status-badge ${remarkClass}`;
        remarkBadge.textContent = remarkText;
        remarkCell.appendChild(remarkBadge);
        row.appendChild(remarkCell);

        // Status
        const statusCell = document.createElement('td');
        const statusFix = employee.status.charAt(0).toUpperCase() + employee.status.slice(1);
        statusCell.textContent = statusFix;
        row.appendChild(statusCell);
        
        // Actions
        const actionsCell = document.createElement('td');
        const actionLinks = document.createElement('div');
        actionLinks.className = 'action-links';
        
        const viewLink = document.createElement('a');
        viewLink.href = '../employeeattendance/employeeattendancehistory.html';
        viewLink.className = 'action-link';
        viewLink.textContent = 'View';
        viewLink.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = viewLink.href;
        });
        
        actionLinks.appendChild(viewLink);
        actionsCell.appendChild(actionLinks);
        row.appendChild(actionsCell);
        
        tbody.appendChild(row);
    });
}

// Get filtered data
function getFilteredData(searchTerm = '') {
    let filtered = attendanceData;
    
    // Apply status filter
    if (currentFilter === 'on-time') {
        filtered = filtered.filter(emp => emp.remarks === 'on-time');
    } else if (currentFilter === 'overtime') {
        filtered = filtered.filter(emp => emp.remarks === 'overtime');
    } else if (currentFilter === 'undertime') {
        filtered = filtered.filter(emp => emp.remarks === 'undertime');
    }
    
    // Apply search filter
    if (searchTerm) {
        filtered = filtered.filter(employee => 
            employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee.remarks.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    return filtered;
}

// Search functionality
const searchInput = document.getElementById('search-input');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value;
        const filteredData = getFilteredData(searchTerm);
        renderTable(filteredData);
    });
}

/*DATE SELECTOR*/
const dateValue = document.querySelector(".date-value");
const calendar = document.querySelector(".calendar-input");
const selector = document.querySelector(".date-selector");

// Filter functionality
const filterBtn = document.getElementById('filter-btn');
const filterMenu = document.getElementById('filter-menu');
const filterOptions = document.querySelectorAll('.filter-option');
const filterText = document.getElementById('filter-text');

if (filterBtn && filterMenu) {
    // Toggle dropdown
    filterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        filterMenu.classList.toggle('show');
    });
    
    // Handle filter selection
    filterOptions.forEach(option => {
        option.addEventListener('click', () => {
            currentFilter = option.dataset.filter;
            
            // Update active state
            filterOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            
            // Update button text
            filterText.textContent = option.querySelector('span').textContent;
            
            // Apply filter
            const searchTerm = searchInput ? searchInput.value : '';
            const filteredData = getFilteredData(searchTerm);
            renderTable(filteredData);
            
            // Close dropdown
            filterMenu.classList.remove('show');
        });
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', () => {
        filterMenu.classList.remove('show');
    });
}

// Set today as default (MM/DD/YYYY)
const today = new Date();
const formattedDate = formatDate(today);
calendar.value = formattedDate;
dateValue.textContent = formattedDate;

// Open native calendar on click
selector.addEventListener("click", () => calendar.showPicker?.());

// Update displayed date
calendar.addEventListener("change", () => {
    const selectedDate = new Date(calendar.value);
    dateValue.textContent = formatDate(selectedDate);
});

updateStats(attendanceData);
renderTable(attendanceData);