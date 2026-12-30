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
const dashboardData = {
    overview: {
        totalEmployees: 100,
        activeEmployees: 98,
        onLeave: 2,
        newHires: 2
    },
    attendance: {
        present: 50,
        absent: 30,
        late: 20
    },
    payroll: {
        processed: 70,
        pending: 30
    },
    employmentTypes: [
        { type: 'Full-Time', count: 80, employees: 80 },
        { type: 'Part-Time', count: 15, employees: 15 },
        { type: 'Contract', count: 5, employees: 5 }
    ],
    departments: [
        { name: 'Engineering', count: 20 },
        { name: 'Marketing', count: 18 },
        { name: 'Designer', count: 17 },
        { name: 'HR', count: 17 },
        { name: 'Product', count: 15 },
        { name: 'Finance', count: 13 }
    ],
    upcomingBirthdays: [
        { name: 'Kim Mingyu', department: 'HR', date: 'Jan 1', initials: 'KM' },
        { name: 'Iyah Mikaela Puso', department: 'Designer', date: 'Jan 2', initials: 'IP' },
    ]
};

// Update Overview Cards
function updateOverviewCards() {
    document.getElementById('total-employees').textContent = dashboardData.overview.totalEmployees;
    document.getElementById('active-employees').textContent = dashboardData.overview.activeEmployees;
    document.getElementById('on-leave').textContent = dashboardData.overview.onLeave;
    document.getElementById('new-hires').textContent = dashboardData.overview.newHires;
}

// Create Attendance Chart
function createAttendanceChart() {
    const ctx = document.getElementById('attendance-chart').getContext('2d');
    const data = dashboardData.attendance;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Present', 'Absent', 'Late'],
            datasets: [{
                data: [data.present, data.absent, data.late],
                backgroundColor: ['#2c5f7a', '#6fa3bb', '#a8d5e2'],
                borderWidth: 0,
                hoverOffset: 15,
                hoverBorderWidth: 3,
                hoverBorderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    },
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    }
                }
            },
            cutout: '65%',
            animation: {
                animateRotate: true,
                animateScale: true
            }
        }
    });

    // Create legend with DOM manipulation
    const legendContainer = document.getElementById('attendance-legend');
    const labels = ['Present', 'Absent', 'Late'];
    const colors = ['#2c5f7a', '#6fa3bb', '#a8d5e2'];

    labels.forEach((label, index) => {
        const legendItem = document.createElement('div');
        legendItem.className = 'legend-item';
        
        const legendColor = document.createElement('div');
        legendColor.className = 'legend-color';
        legendColor.style.backgroundColor = colors[index];
        
        const legendLabel = document.createElement('span');
        legendLabel.className = 'legend-label';
        legendLabel.style.color = colors[index];
        legendLabel.textContent = label;
        
        legendItem.appendChild(legendColor);
        legendItem.appendChild(legendLabel);
        legendContainer.appendChild(legendItem);
    });
}

// Create Payroll Chart
function createPayrollChart() {
    const ctx = document.getElementById('payroll-chart').getContext('2d');
    const data = dashboardData.payroll;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Processed', 'Pending'],
            datasets: [{
                data: [data.processed, data.pending],
                backgroundColor: ['#2c5f7a', '#a8d5e2'],
                borderWidth: 0,
                hoverOffset: 15,
                hoverBorderWidth: 3,
                hoverBorderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    },
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    }
                }
            },
            cutout: '65%',
            animation: {
                animateRotate: true,
                animateScale: true
            }
        }
    });

    // Create legend with DOM manipulation
    const legendContainer = document.getElementById('payroll-legend');
    const labels = ['Processed', 'Pending'];
    const colors = ['#2c5f7a', '#a8d5e2'];

    labels.forEach((label, index) => {
        const legendItem = document.createElement('div');
        legendItem.className = 'legend-item';
        
        const legendColor = document.createElement('div');
        legendColor.className = 'legend-color';
        legendColor.style.backgroundColor = colors[index];
        
        const legendLabel = document.createElement('span');
        legendLabel.className = 'legend-label';
        legendLabel.style.color = colors[index];
        legendLabel.textContent = label;
        
        legendItem.appendChild(legendColor);
        legendItem.appendChild(legendLabel);
        legendContainer.appendChild(legendItem);
    });
}

// Render Employment Type Distribution
function renderEmploymentTypes() {
    const container = document.getElementById('employment-type-list');
    const total = dashboardData.overview.totalEmployees;
    const colors = ['#2c5f7a', '#5a8fa9', '#7eb3cc'];

    dashboardData.employmentTypes.forEach((type, index) => {
        const percentage = Math.round((type.count / total) * 100);
        
        // Create distribution item
        const item = document.createElement('div');
        item.className = 'distribution-item';
        
        // Create item label container
        const itemLabel = document.createElement('div');
        itemLabel.className = 'item-label';
        
        const itemName = document.createElement('div');
        itemName.className = 'item-name';
        itemName.textContent = type.type;
        
        const itemCount = document.createElement('div');
        itemCount.className = 'item-count';
        itemCount.textContent = `${type.employees} Employees`;
        
        itemLabel.appendChild(itemName);
        itemLabel.appendChild(itemCount);
        
        // Create item value
        const itemValue = document.createElement('div');
        itemValue.className = 'item-value';
        itemValue.textContent = `${percentage}%`;
        
        // Create item bar
        const itemBar = document.createElement('div');
        itemBar.className = 'item-bar';
        
        const itemBarFill = document.createElement('div');
        itemBarFill.className = 'item-bar-fill';
        itemBarFill.style.width = `${percentage}%`;
        itemBarFill.style.backgroundColor = colors[index];
        
        itemBar.appendChild(itemBarFill);
        
        // Append all elements to item
        item.appendChild(itemLabel);
        item.appendChild(itemValue);
        item.appendChild(itemBar);
        
        container.appendChild(item);
        
        // Trigger animation after element is in DOM
        setTimeout(() => {
            itemBarFill.classList.add('animate');
        }, 50);
    });
}

// Render Department Breakdown
function renderDepartments() {
    const container = document.getElementById('department-list');
    const total = dashboardData.overview.totalEmployees;
    const colors = ['#2c5f7a', '#3d6f8a', '#4e7f9a', '#5a8fa9', '#6fa3bb', '#7eb3cc'];

    dashboardData.departments.forEach((dept, index) => {
        const percentage = Math.round((dept.count / total) * 100);
        
        // Create distribution item
        const item = document.createElement('div');
        item.className = 'distribution-item';
        
        // Create item label container
        const itemLabel = document.createElement('div');
        itemLabel.className = 'item-label';
        
        const itemName = document.createElement('div');
        itemName.className = 'item-name';
        itemName.textContent = dept.name;
        
        itemLabel.appendChild(itemName);
        
        // Create item value
        const itemValue = document.createElement('div');
        itemValue.className = 'item-value';
        itemValue.textContent = dept.count;
        
        // Create item bar
        const itemBar = document.createElement('div');
        itemBar.className = 'item-bar';
        
        const itemBarFill = document.createElement('div');
        itemBarFill.className = 'item-bar-fill';
        itemBarFill.style.width = `${percentage}%`;
        itemBarFill.style.backgroundColor = colors[index % colors.length];
        
        itemBar.appendChild(itemBarFill);
        
        // Append all elements to item
        item.appendChild(itemLabel);
        item.appendChild(itemValue);
        item.appendChild(itemBar);
        
        container.appendChild(item);
        
        // Trigger animation after element is in DOM
        setTimeout(() => {
            itemBarFill.classList.add('animate');
        }, 50);
    });
}

// Render Upcoming Birthdays
function renderBirthdays() {
    const container = document.getElementById('birthday-list');

    dashboardData.upcomingBirthdays.forEach(person => {
        // Create birthday item
        const item = document.createElement('div');
        item.className = 'birthday-item';
        
        // Create avatar
        const avatar = document.createElement('div');
        avatar.className = 'birthday-avatar';
        avatar.textContent = person.initials;
        
        // Create birthday info container
        const info = document.createElement('div');
        info.className = 'birthday-info';
        
        const name = document.createElement('div');
        name.className = 'birthday-name';
        name.textContent = person.name;
        
        const dept = document.createElement('div');
        dept.className = 'birthday-dept';
        dept.textContent = person.department;
        
        info.appendChild(name);
        info.appendChild(dept);
        
        // Create birthday date
        const dateContainer = document.createElement('div');
        dateContainer.className = 'birthday-date';
        
        const icon = document.createElement('i');
        icon.className = 'fa-solid fa-cake-candles';
        
        const dateText = document.createTextNode(person.date);
        
        dateContainer.appendChild(icon);
        dateContainer.appendChild(document.createTextNode(' '));
        dateContainer.appendChild(dateText);
        
        // Append all elements to item
        item.appendChild(avatar);
        item.appendChild(info);
        item.appendChild(dateContainer);
        
        container.appendChild(item);
    });
}

// Initialize Dashboard
function initDashboard() {
    updateOverviewCards();
    createAttendanceChart();
    createPayrollChart();
    renderEmploymentTypes();
    renderDepartments();
    renderBirthdays();
}

// Run on page load
initDashboard();