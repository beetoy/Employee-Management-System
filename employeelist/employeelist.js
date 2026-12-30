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

// ----------------- Element Selectors -----------------
const addEmployeeBtn = document.getElementById("addEmployeeBtn");
const modal = document.getElementById("modal");
//First Page
const empName = document.getElementById("empName");
const empBirth = document.getElementById("empBirth");
const empAddress = document.getElementById("empAddress")
const empGender = document.querySelector('input[name="gender"]:checked')?.value;
const empContact = document.getElementById("empContact")
const empEmail = document.getElementById("empEmail")
const emName = document.getElementById("emName");
const emRelationship = document.getElementById("emRelationship");
const emContact = document.getElementById("emContact")
//Second Page
const empDepartment = document.getElementById("empDepartment")
const empPosition = document.getElementById("empPosition");
const empStartDate = document.getElementById("empStartDate");
const empType = document.getElementById("empType");
const empStatus = document.getElementById("empStatus");
const empSalary = document.getElementById("empSalary")
const empBenefits = Array.from(document.querySelectorAll('input[name="benefits"]:checked')).map(cb => cb.value);

const employeeTableBody = document.getElementById("employee-table");
const countTotal = document.getElementById("countTotal");
const countActive = document.getElementById("countActive");
const countOnLeave = document.getElementById("countOn-Leave");

const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");
const filterStatus = document.getElementById("filterStatus");

const deleteModal = document.getElementById("deleteModal");
const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

const steps = document.querySelectorAll(".form-step");
const tabs = document.querySelectorAll(".tab");
const cancelBtn = document.getElementById("cancelBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

const empDetOverlay = document.getElementById("employeeDetailsOverlay");
const empDetModal = document.getElementById("employeeDetailsModal");
const empDetCloseBtn = document.getElementById("empDetCloseBtn");
const empDetEditBtn = document.getElementById("empDetEditBtn");

const emptyState = document.querySelector(".empty-state");

// ----------------- Example Data -----------------
let employees = [
    {
    name: "Kim Mingyu",
    birth: "2000-01-01",
    address: "123 Street",
    gender: "Male",
    contact: "09123456789",
    email: "kim@example.com",
    emname: "Iyah Puso",
    emrelationship: "Mother",
    emcontact: "09112223333",
    department: "HR",
    position: "HR Manager",
    startDate: "2022-11-12",
    type: "Full-time",
    status: "Active",
    salary: 30000,
    benefits: 'SSS, PhilHealth, Pag-IBIG'
    }
];

let editingEmployeeId = null;
let employeeToDeleteId = null;
let currentViewedEmployeeId = null;
let currentStep = 1;

employees = employees.map((emp, index) => ({ id: index + 1, ...emp }));
let employeeIdCounter = Math.max(...employees.map(emp => emp.id), 0);

console.log(employeeIdCounter)
// ----------------- Helpers -----------------
function generateQRCode(employeeId, containerId = "qrcode") {
    const qrCodeContainer = document.getElementById(containerId);
    qrCodeContainer.innerHTML = '';
    new QRCode(qrCodeContainer, {
        text: String(employeeId),
        width: 300,
        height: 300
    });
}

function getFormData() {
    return {
        //First Page
        name: empName.value.trim(),
        birth: empBirth.value,
        address: empAddress.value,
        gender: document.querySelector('input[name="gender"]:checked')?.value,
        contact: empContact.value.trim(),
        email: empEmail.value,
        emname: emName.value,
        emrelationship: emRelationship.value,
        emcontact: emContact.value,

        //Second Page
        department: empDepartment.value,
        position: empPosition.value,
        startDate: empStartDate.value,
        type: empType.value,
        status: empStatus.value,
        salary: empSalary.value,
        benefits: Array.from(document.querySelectorAll('input[name="benefits"]:checked')).map(cb => cb.value)
    };
}

function openModal() {
    modal.classList.remove("hidden");
    currentStep = 1;

    if (editingEmployeeId === null) { 
        clearModal();
        employeeIdCounter += 1;
        generateQRCode(employeeIdCounter.id);
    } else {
        const employee = employees.find(emp => emp.id === editingEmployeeId);
        if (employee) {
            // Personal Info
            empName.value = employee.name || "";
            empBirth.value = employee.birth || "";
            empAddress.value = employee.address || "";
            if (employee.gender) {
                document.querySelector(`input[name="gender"][value="${employee.gender}"]`).checked = true;
            }
            empContact.value = employee.contact || "";
            empEmail.value = employee.email || "";

            // Emergency Contact
            emName.value = employee.emname || "";
            emRelationship.value = employee.emrelationship || "";
            emContact.value = employee.emcontact || "";

            // Work Info
            empDepartment.value = employee.department || "";
            empPosition.value = employee.position || "";
            empStartDate.value = employee.startDate || "";
            empType.value = employee.type || "";
            empStatus.value = employee.status || "";
            empSalary.value = employee.salary || "";

            // Benefits (checkboxes)
            document.querySelectorAll('input[name="benefits"]').forEach(cb => {
                cb.checked = employee.benefits?.includes(cb.value) || false;
            });
        }
    }
    showStep(currentStep);
}

function closeModal() {
    modal.classList.add("hidden");
    clearModal();
    editingEmployeeId = null;
    currentStep = 1;
    showStep(currentStep);
}

function clearModal() {
    //First Page
    empName.value = "";
    empBirth.value = "";
    empAddress.value = "";
    document.querySelectorAll('input[name="gender"]').forEach(r => r.checked = false);
    empContact.value = "";
    empEmail.value = "";
    emName.value = "";
    emRelationship.value = "";
    emContact.value = "";
    //Second Page
    empDepartment.value = "";
    empPosition.value = "";
    empStartDate.value = "";
    empType.value = "";
    empStatus.value = "";
    empSalary.value = "";
    document.querySelectorAll('input[name="benefits"]').forEach(cb => cb.checked = false);
}

function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  return `${month}/${day}/${year}`;
}

function formatCurrency(amount) {
    return '₱' + amount.toLocaleString();
}

function showStep(step) {
    steps.forEach(s => s.classList.remove("active"));
    tabs.forEach(t => t.classList.remove("active"));

    document.getElementById(`step-${step}`).classList.add("active");
    document.querySelector(`.tab[data-step="${step}"]`).classList.add("active");

    prevBtn.style.display = step === 1 ? "none" : "inline-block";

    if (editingEmployeeId !== null) {
        if (step === 2) {
            nextBtn.textContent = "Save";
        } else {
            nextBtn.textContent = "Continue";
        }
        document.querySelector(".modal-header h2").textContent = "EDIT EMPLOYEE";
    } else {
        nextBtn.textContent = step === steps.length ? "Finish" : "Continue";
        document.querySelector(".modal-header h2").textContent = "ADD EMPLOYEE";
    }
}

function openEmpDetails() {
  empDetOverlay.classList.remove("hidden");
  empDetModal.classList.remove("hidden");
}

function closeEmpDetails() {
  empDetOverlay.classList.add("hidden");
  empDetModal.classList.add("hidden");
}

// ----------------- Add / Edit Employee -----------------
nextBtn.addEventListener("click", () => {

    if (editingEmployeeId !== null && currentStep === 2) {
        const data = getFormData();

        const emp = employees.find(e => e.id === editingEmployeeId);
        Object.assign(emp, data);
        renderTable();
        updateCounts();
        closeModal();
        return;
    }

    if (currentStep === 1) {
        const selectedGender = document.querySelector('input[name="gender"]:checked')?.value;

        if (
            !empName.value ||
            !empBirth.value ||
            !selectedGender ||
            !empContact.value ||
            !empEmail.value ||
            !emName.value ||
            !emRelationship.value ||
            !emContact.value
        ) {
            alert("Please fill all required fields.");
            return; 
        }
    }

    if (currentStep === 2) {
        if (
            !empDepartment.value ||
            !empPosition.value ||
            !empStartDate.value ||
            !empType.value ||
            !empStatus.value ||
            !empSalary.value
        ) {
            alert("Please fill all required fields.");
            return;
        }
    }

    if (currentStep < steps.length) {
        currentStep++;
        showStep(currentStep);
        return;
    }

    const data = getFormData();

    if (editingEmployeeId) {
        const emp = employees.find(e => e.id === editingEmployeeId);
        if (emp) {
            Object.assign(emp, data);
        }
    } else {
        employeeIdCounter += 1;
        const newEmployee = { id: employeeIdCounter, ...data }; // Generate a unique ID
        employees.push(newEmployee);
    }

    renderTable();
    updateCounts();
    closeModal();
});

prevBtn.addEventListener("click", () => {
    if (currentStep > 1) {
        currentStep--;
        showStep(currentStep);
    }
});

cancelBtn.addEventListener("click", closeModal);
addEmployeeBtn.addEventListener("click", openModal);

// ----------------- Render Table -----------------
function renderTable() {
    employeeTableBody.innerHTML = ""; // clear rows

    const searchValue = searchInput.value.toLowerCase();

    const filteredEmployees = employees.filter(emp => {
        const empName = emp.name ? emp.name.toLowerCase() : 'Not Provided';
        const empPosition = emp.position ? emp.position.toLowerCase() : 'Not Provided';
        const searchMatch = empName.includes(searchValue) || empPosition.includes(searchValue);

        const empType = emp.type ? emp.type.toLowerCase() : 'Not Provided';
        const empStatus = emp.status ? emp.status.toLowerCase() : 'Unknown';
        const typeMatch = filterType.value === "all" || empType === filterType.value;
        const statusMatch = filterStatus.value === "all" || empStatus === filterStatus.value;

        return searchMatch && typeMatch && statusMatch;
    });

    if (filteredEmployees.length === 0) {
        emptyState.style.display = "table-row";
        employeeTableBody.appendChild(emptyState);
        return;
    }
    filteredEmployees.forEach(emp => {

        const statusClass = emp.status === 'Active' ? 'status-active' : emp.status === 'On-Leave' ? 'status-on-leave' : 'status-inactive';
        const statusText = emp.status.charAt(0).toUpperCase() + emp.status.slice(1).replace(/\s/g, "-");

        const tr = document.createElement("tr");

        const nameCell = document.createElement('td');
        nameCell.className = 'employee-name';
        nameCell.textContent = emp.name;

        const positionCell = document.createElement('td');
        positionCell.textContent = emp.position;

        const startDateCell = document.createElement('td');
        startDateCell.textContent = emp.startDate;

        const typeCell = document.createElement('td');
        typeCell.textContent = emp.type;

        const statusCell = document.createElement('td');
        const statusBadge = document.createElement('span');
        statusBadge.className = `status-badge ${statusClass}`;
        statusBadge.textContent = statusText;
        statusCell.appendChild(statusBadge);
        
        // Now append each cell to the row
        tr.appendChild(nameCell);
        tr.appendChild(positionCell);
        tr.appendChild(startDateCell);
        tr.appendChild(typeCell);
        tr.appendChild(statusCell);

        const actionsCell = document.createElement('td');
        actionsCell.innerHTML = `
            <button class="action-btn view">View</button>
            <button class="action-btn edit">Edit</button>
            <button class="action-btn delete">Delete</button>
        `;
        tr.appendChild(actionsCell);

        tr.querySelector(".view").addEventListener("click", () => {
            currentViewedEmployeeId = emp.id;
            setEmpDetails(emp);
            openEmpDetails();
        });

        tr.querySelector(".edit").addEventListener("click", () => {
            editingEmployeeId = emp.id;
            openModal();
            generateQRCode(emp.id);
        });

        tr.querySelector(".delete").addEventListener("click", () => {
            deleteModal.classList.remove("hidden");
            employeeToDeleteId = emp.id;
            document.getElementById("deleteMessage").textContent = `Are you sure you want to delete employee "${emp.name}"?`;
        });

        employeeTableBody.appendChild(tr);
    });
}

// ----------------- Delete -----------------
cancelDeleteBtn.addEventListener("click", () => {
    deleteModal.classList.add("hidden");
    employeeToDeleteId = null;
});

confirmDeleteBtn.addEventListener("click", () => {
    if (employeeToDeleteId) {
        employees = employees.filter(e => e.id !== employeeToDeleteId);
        renderTable();
        updateCounts();
    }
    deleteModal.classList.add("hidden");
    employeeToDeleteId = null;
});

// ----------------- Counts -----------------
function updateCounts() {
    countTotal.textContent = employees.length;
    countActive.textContent = employees.filter(e => e.status === "Active").length;
    countOnLeave.textContent = employees.filter(e => e.status === "On-Leave").length;
}

// ----------------- Search & Filters -----------------
searchInput.addEventListener("input", renderTable);
filterType.addEventListener("change", renderTable);
filterStatus.addEventListener("change", renderTable);

// ----------------- Employee Details -----------------

function setEmpDetails(emp) {
  // Left column
  generateQRCode(emp.id, "qrbox");
  document.getElementById("empDetName").textContent = emp.name || "";
  document.getElementById("empDetDept").textContent = emp.department || "";
  document.getElementById("empDetPosition").textContent = emp.position || "";
  document.getElementById("empDetStart").textContent = formatDate(emp.startDate) || "";

  // Right column - Personal Details
  document.getElementById("empDetDob").textContent = emp.birth ? formatDate(emp.birth) : "";
  document.getElementById("empDetGender").textContent = emp.gender || "";
  document.getElementById("empDetPhone").textContent = emp.contact || "";
  document.getElementById("empDetEmail").textContent = emp.email || "";
  document.getElementById("empDetAddress").textContent = emp.address || "";

  // Emergency Contact
  document.getElementById("empDetEmerName").textContent = emp.emname || "";
  document.getElementById("empDetEmerRel").textContent = emp.emrelationship || "";
  document.getElementById("empDetEmerPhone").textContent = emp.emcontact || "";

  // Salary and Benefits
  document.getElementById("empDetSalary").textContent = formatCurrency(emp.salary) || formatCurrency("");
  document.getElementById("empDetEmpType").textContent = emp.type || "";
  document.getElementById("empDetBenefits").textContent = emp.benefits || "No Benefits listed.";
}

// Close interactions
empDetOverlay.addEventListener("click", closeEmpDetails);
empDetCloseBtn.addEventListener("click", closeEmpDetails);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeEmpDetails();
  }
});

// ----------------- Calls -----------------
showStep(currentStep);
updateCounts();
renderTable();