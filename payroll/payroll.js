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

// Sample payroll data
const payrollData = [
    {
        name: "Kim Mingyu",
        position: "HR Manager",
        baseSalary: 50000,
        overtime: 4000,
        bonuses: 7000,
        deductions: 7000,
        netPay: 54000,
        status: "processed"
    }
];

// Current filter state
let currentFilter = 'all';
let isEditMode = false;

// Format currency
function formatCurrency(amount) {
    return '₱' + amount.toLocaleString();
}

// Format date to MM/DD/YY
function formatDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${month}/${day}/${year}`;
}

// Update stats
function updateStats(data) {
    const total = data.length;
    const processed = data.filter(emp => emp.status === 'processed').length;
    const pending = data.filter(emp => emp.status === 'pending').length;

    // Get all stat-number elements in order
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length >= 3) {
        statNumbers[0].textContent = total;      
        statNumbers[1].textContent = processed;  
        statNumbers[2].textContent = pending;   
    }
}

// Render table
function renderTable(data) {
    const tbody = document.getElementById('payroll-table');
    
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
        
        const statusClass = employee.status === 'processed' ? 'status-processed' : 'status-pending';
        const statusText = employee.status.charAt(0).toUpperCase() + employee.status.slice(1);
        
        // Employee Name
        const nameCell = document.createElement('td');
        nameCell.className = 'employee-name';
        nameCell.textContent = employee.name;
        row.appendChild(nameCell);
        
        // Position
        const positionCell = document.createElement('td');
        positionCell.textContent = employee.position;
        row.appendChild(positionCell);
        
        // Base Salary
        const salaryCell = document.createElement('td');
        salaryCell.textContent = formatCurrency(employee.baseSalary);
        row.appendChild(salaryCell);
        
        // Overtime
        const overtimeCell = document.createElement('td');
        overtimeCell.textContent = formatCurrency(employee.overtime);
        row.appendChild(overtimeCell);
        
        // Bonuses
        const bonusesCell = document.createElement('td');
        bonusesCell.textContent = formatCurrency(employee.bonuses);
        row.appendChild(bonusesCell);
        
        // Deductions
        const deductionsCell = document.createElement('td');
        deductionsCell.textContent = formatCurrency(employee.deductions);
        row.appendChild(deductionsCell);
        
        // Net Pay
        const netPayCell = document.createElement('td');
        netPayCell.textContent = formatCurrency(employee.netPay);
        row.appendChild(netPayCell);
        
        // Status
        const statusCell = document.createElement('td');
        const statusBadge = document.createElement('span');
        statusBadge.className = `status-badge ${statusClass}`;
        statusBadge.textContent = statusText;
        statusCell.appendChild(statusBadge);
        row.appendChild(statusCell);
        
        // Actions
        const actionsCell = document.createElement('td');
        const actionLinks = document.createElement('div');
        actionLinks.className = 'action-links';
        
        const editLink = document.createElement('a');
        editLink.className = 'action-link';
        editLink.textContent = 'Edit';
        editLink.addEventListener('click', (e) => {
            e.preventDefault();
            openPayslip(employee);
            enableEditMode()
        });
        
        const viewLink = document.createElement('a');
        viewLink.className = 'action-link';
        viewLink.textContent = 'View';
        viewLink.addEventListener('click', (e) => {
            e.preventDefault();
            openPayslip(employee);
        });
        
        actionLinks.appendChild(editLink);
        actionLinks.appendChild(viewLink);
        actionsCell.appendChild(actionLinks);
        row.appendChild(actionsCell);
        
        tbody.appendChild(row);
    });
}

// Get filtered data
function getFilteredData(searchTerm = '') {
    let filtered = payrollData;
    
    // Apply status filter
    if (currentFilter === 'processed') {
        filtered = filtered.filter(emp => emp.status === 'processed');
    } else if (currentFilter === 'pending') {
        filtered = filtered.filter(emp => emp.status === 'pending');
    }
    
    // Apply search filter
    if (searchTerm) {
        filtered = filtered.filter(employee => 
            employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee.position.toLowerCase().includes(searchTerm.toLowerCase())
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

// Date Range Picker functionality
const dateSelector = document.getElementById('date-selector');
const dateModal = document.getElementById('date-modal');
const closeModal = document.getElementById('close-modal');
const cancelDate = document.getElementById('cancel-date');
const applyDate = document.getElementById('apply-date');
const startDateInput = document.getElementById('start-date');
const endDateInput = document.getElementById('end-date');
const payrollPeriodInput = document.getElementById('payroll-period-input');

// Set default dates 
if (startDateInput && endDateInput) {
    startDateInput.value = '2025-12-01';
    endDateInput.value = '2025-12-15';
}

if (dateSelector && dateModal) {
    // Open modal
    dateSelector.addEventListener('click', () => {
        dateModal.classList.add('show');
    });
    
    // Close modal
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            dateModal.classList.remove('show');
        });
    }
    
    if (cancelDate) {
        cancelDate.addEventListener('click', () => {
            dateModal.classList.remove('show');
        });
    }
    
    // Close on outside click
    dateModal.addEventListener('click', (e) => {
        if (e.target === dateModal) {
            dateModal.classList.remove('show');
        }
    });
    
    // Apply date range
    if (applyDate) {
        applyDate.addEventListener('click', () => {
            const startDateValue = startDateInput.value;
            const endDateValue = endDateInput.value;
            
            // Check if dates are selected
            if (!startDateValue || !endDateValue) {
                alert('Please select both start and end dates.');
                return;
            }
            
            const startDate = new Date(startDateValue);
            const endDate = new Date(endDateValue);
            
            // Validate dates
            if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
                alert('Invalid date format.');
                return;
            }
            
            if (startDate > endDate) {
                alert('Start date must be before or equal to end date.');
                return;
            }
            
            // Format and update the display
            const formattedRange = `${formatDate(startDate)} - ${formatDate(endDate)}`;
            
            if (payrollPeriodInput) {
                payrollPeriodInput.value = formattedRange;
            }
            
            // Close modal
            dateModal.classList.remove('show');
        });
    }
}

/// Payslip modal

const payslipOverlay = document.getElementById('payslip-overlay');
const payslipCloseBtn = document.getElementById('payslip-close-btn');
const payslipEditBtn = document.getElementById('payslip-edit-btn');
const payslipPrintBtn = document.getElementById('payslip-print-btn');
const payslipSaveBtn = document.getElementById('payslip-save-btn');

const psPeriod = document.getElementById('ps-period');
const psName = document.getElementById('ps-name');
const psDept = document.getElementById('ps-dept');
const psPosition = document.getElementById('ps-position');
const psDays = document.getElementById('ps-days');
const psUndertime = document.getElementById('ps-undertime');
const psOtRegular = document.getElementById('ps-ot-regular');
const psOtRegularHoliday = document.getElementById('ps-ot-regular-holiday');
const psOtSpecialHoliday = document.getElementById('ps-ot-special-holiday');

const psBasic = document.getElementById('ps-basic');
const psOtAmount = document.getElementById('ps-ot-amount');
const psDedPagibig = document.getElementById('ps-ded-pagibig');
const psDedSSS = document.getElementById('ps-ded-sss');
const psDedPhilhealth = document.getElementById('ps-ded-philhealth');
const psGross = document.getElementById('ps-gross');
const psTotalDeductions = document.getElementById('ps-total-deductions');
const psNetPay = document.getElementById('ps-net-pay');

function openPayslip(employee) {
    isEditMode = false;
    disableEditMode();
    
    psPeriod.textContent = employee.period;
    psName.textContent = employee.name;
    psDept.textContent = employee.dept;
    psPosition.textContent = employee.position;

    psDays.textContent = employee.days;
    psUndertime.textContent = employee.undertime;
    psOtRegular.textContent = employee.regular;
    psOtRegularHoliday.textContent = employee.regholi;
    psOtSpecialHoliday.textContent = employee.speholi;

    psBasic.textContent = employee.baseSalary.toLocaleString();
    psOtAmount.textContent = employee.overtime > 0 ? employee.overtime.toLocaleString() : "-";
    psDedPagibig.textContent = employee.pagibig;
    psDedSSS.textContent = employee.sss;
    psDedPhilhealth.textContent = employee.philhealth;

    recalcPayslip();
    payslipOverlay.classList.add('show');
}

function closePayslip() {
    isEditMode = false;
    disableEditMode();
    payslipOverlay.classList.remove('show');
}

if (payslipCloseBtn) {
    payslipCloseBtn.addEventListener('click', closePayslip);
}

if (payslipOverlay) {
    payslipOverlay.addEventListener('click', (e) => {
        if (e.target === payslipOverlay) {
            closePayslip();
        }
    });
}

if (payslipPrintBtn) {
    payslipPrintBtn.addEventListener('click', () => {
        window.print();
    });
}

// Edit mode functionality
if (payslipEditBtn) {
    payslipEditBtn.addEventListener('click', () => {
        isEditMode = !isEditMode;
        if (isEditMode) {
            enableEditMode();
        } else {
            disableEditMode();
        }
    });
}

if (payslipSaveBtn) {
    payslipSaveBtn.addEventListener('click', () => {
        saveChanges();
        isEditMode = false;
        disableEditMode();
    });
}

function enableEditMode() {
    const editableElements = document.querySelectorAll('.editable');
    editableElements.forEach(el => {
        el.contentEditable = true;
        el.classList.add('editing');
    });
    
    payslipEditBtn.innerHTML = '<i class="fa-solid fa-xmark"></i><span>Cancel</span>';
    payslipSaveBtn.style.display = 'flex';
    payslipPrintBtn.style.display = 'none';
}

function disableEditMode() {
    const editableElements = document.querySelectorAll('.editable');
    editableElements.forEach(el => {
        el.contentEditable = false;
        el.classList.remove('editing');
    });
    
    payslipEditBtn.innerHTML = '<i class="fa-solid fa-pen-to-square"></i><span>Edit</span>';
    payslipSaveBtn.style.display = 'none';
    payslipPrintBtn.style.display = 'flex';
}

function saveChanges() {
    recalcPayslip();
    alert('Changes saved successfully!');
}

function parseNumber(str) {
    if (!str || str === '-') return 0;
    return Number(str.replace(/,/g, '')) || 0;
}

function recalcPayslip() {
    const basic = parseNumber(psBasic.textContent);
    const ot = parseNumber(psOtAmount.textContent);
    const pagibig = parseNumber(psDedPagibig.textContent);
    const sss = parseNumber(psDedSSS.textContent);
    const phil = parseNumber(psDedPhilhealth.textContent);

    const gross = basic + ot;
    const totalDed = pagibig + sss + phil;
    const net = gross - totalDed;

    psGross.textContent = gross.toLocaleString();
    psTotalDeductions.textContent = totalDed.toLocaleString();
    psNetPay.textContent = net.toLocaleString();
}

// Add input listeners for real-time calculation
[psBasic, psOtAmount, psDedPagibig, psDedSSS, psDedPhilhealth].forEach(el => {
    if (el) {
        el.addEventListener('input', () => {
            if (isEditMode) {
                recalcPayslip();
            }
        });
    }
});

// Initial render
updateStats(payrollData);
renderTable(payrollData);