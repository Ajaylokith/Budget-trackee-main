

// ============ STATE MANAGEMENT ============

let users = JSON.parse(localStorage.getItem("budgetTrackerUsers")) || [];
let currentUser = null;
let expenses = [];
let budget = 0;

// ============ INITIALIZATION ============

document.addEventListener('DOMContentLoaded', function() {
    checkUserSession();
    
    // Dark mode persistence
    if (localStorage.getItem("darkMode") === "true") {
        document.body.classList.add("dark");
    }
    
    // Set default date after DOM is fully loaded
    setTimeout(function() {
        setDefaultDate();
    }, 100);
});

function checkUserSession() {
    let loggedInUser = localStorage.getItem("loggedInUser");
    
    if (loggedInUser) {
        currentUser = JSON.parse(loggedInUser);
        loadUserData();
        showApp();
    } else {
        showAuthPage();
    }
}

function setDefaultDate() {
    let today = new Date().toISOString().split('T')[0];
    document.getElementById("date").value = today;
}

// ============ VIEW MODE TOGGLE ============

function setViewMode(mode) {
    let authContainer = document.getElementById("authSection");
    let buttons = document.querySelectorAll(".view-toggle-btn");
    
    // Remove active class from all buttons
    buttons.forEach(btn => btn.classList.remove("active"));
    
    // Add active class to clicked button using event target
    if (event && event.target) {
        event.target.classList.add("active");
    }
    
    // Toggle mobile-view class
    if (mode === 'mobile') {
        authContainer.classList.add("mobile-view");
        localStorage.setItem("viewMode", "mobile");
    } else {
        authContainer.classList.remove("mobile-view");
        localStorage.setItem("viewMode", "desktop");
    }
    
    console.log("View mode changed to:", mode);
    console.log("Mobile view class present:", authContainer.classList.contains("mobile-view"));
}

// ============ AUTHENTICATION FUNCTIONS ============

function toggleAuthForm() {
    event.preventDefault();
    document.getElementById("loginForm").classList.toggle("active");
    document.getElementById("registerForm").classList.toggle("active");
    clearAuthErrors();
}

function handleRegister() {
    let name = document.getElementById("registerName").value.trim();
    let email = document.getElementById("registerEmail").value.trim();
    let password = document.getElementById("registerPassword").value;
    let confirmPassword = document.getElementById("registerConfirm").value;
    let errorDiv = document.getElementById("registerError");

    errorDiv.classList.remove("show");
    errorDiv.innerText = "";

    // Validation
    if (!name || !email || !password || !confirmPassword) {
        showError(errorDiv, "Please fill all fields");
        return;
    }

    if (name.length < 3) {
        showError(errorDiv, "Name must be at least 3 characters");
        return;
    }

    if (!isValidEmail(email)) {
        showError(errorDiv, "Please enter a valid email");
        return;
    }

    if (password.length < 6) {
        showError(errorDiv, "Password must be at least 6 characters");
        return;
    }

    if (password !== confirmPassword) {
        showError(errorDiv, "Passwords don't match");
        return;
    }

    // Check if email already exists
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        showError(errorDiv, "Email already registered");
        return;
    }

    // Create new user
    let newUser = {
        id: Date.now(),
        name: name,
        email: email,
        password: btoa(password), // Simple encoding (not recommended for real apps)
        createdAt: new Date().toLocaleString(),
        expenses: []
    };

    users.push(newUser);
    localStorage.setItem("budgetTrackerUsers", JSON.stringify(users));

    showSuccess(errorDiv, "Registration successful! Please login.");
    
    setTimeout(() => {
        toggleAuthForm();
        document.getElementById("registerName").value = "";
        document.getElementById("registerEmail").value = "";
        document.getElementById("registerPassword").value = "";
        document.getElementById("registerConfirm").value = "";
    }, 1500);
}

function handleLogin() {
    let email = document.getElementById("loginEmail").value.trim();
    let password = document.getElementById("loginPassword").value;
    let errorDiv = document.getElementById("loginError");

    errorDiv.classList.remove("show");
    errorDiv.innerText = "";

    if (!email || !password) {
        showError(errorDiv, "Please enter email and password");
        return;
    }

    let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
        showError(errorDiv, "Email not registered");
        return;
    }

    if (btoa(password) !== user.password) {
        showError(errorDiv, "Incorrect password");
        return;
    }

    currentUser = user;
    localStorage.setItem("loggedInUser", JSON.stringify(currentUser));
    loadUserData();
    showApp();
}

function logout() {
    // Save user data before logout
    let userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex > -1) {
        users[userIndex].expenses = expenses;
        users[userIndex].budget = budget;
        localStorage.setItem("budgetTrackerUsers", JSON.stringify(users));
    }

    localStorage.removeItem("loggedInUser");
    currentUser = null;
    expenses = [];
    budget = 0;
    clearAuthErrors();
    document.getElementById("loginEmail").value = "";
    document.getElementById("loginPassword").value = "";
    showAppMessage("Logged out successfully.", "success");
    showAuthPage();
}

// ============ UI FUNCTIONS ============

function showAuthPage() {
    document.getElementById("authSection").classList.remove("hidden");
    document.getElementById("appSection").classList.add("hidden");
    document.getElementById("loginForm").classList.add("active");
    document.getElementById("registerForm").classList.remove("active");
}

function showApp() {
    document.getElementById("authSection").classList.add("hidden");
    document.getElementById("appSection").classList.remove("hidden");
    document.getElementById("userDisplayName").innerText = currentUser.name;
    renderExpenses();
    updateBudgetDisplay();
}

function clearAuthErrors() {
    document.getElementById("loginError").classList.remove("show");
    document.getElementById("registerError").classList.remove("show");
}

function showAppMessage(message, type = "success") {
    const appMessage = document.getElementById("appMessage");
    appMessage.innerText = message;
    appMessage.className = `app-message ${type}`;
    appMessage.style.display = "block";

    clearTimeout(window.appMessageTimer);
    window.appMessageTimer = setTimeout(() => {
        appMessage.style.display = "none";
    }, 3000);
}

function showError(element, message) {
    element.innerText = "❌ " + message;
    element.classList.add("show");
}

function showSuccess(element, message) {
    element.innerHTML = "✅ " + message;
    element.classList.add("show");
    element.style.background = "#dcfce7";
    element.style.color = "#166534";
}

// ============ DATA MANAGEMENT ============

function loadUserData() {
    let user = users.find(u => u.id === currentUser.id);
    if (user) {
        expenses = user.expenses || [];
        budget = user.budget || 0;
        document.getElementById("budgetDisplay").innerText = budget;
    }
}

function saveUserData() {
    let userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex > -1) {
        users[userIndex].expenses = expenses;
        users[userIndex].budget = budget;
        localStorage.setItem("budgetTrackerUsers", JSON.stringify(users));
    }
}

// ============ BUDGET FUNCTIONS ============

function setBudget() {
    let budgetLimit = document.getElementById("budgetLimit").value;

    if (!budgetLimit || budgetLimit <= 0) {
        showAppMessage("Please enter a valid budget amount.", "error");
        return;
    }

    budget = Number(budgetLimit);
    // Reset expenses when budget is reset so 'Total Spent' becomes 0
    expenses = [];
    updateBudgetDisplay();
    document.getElementById("total").innerText = 0;
    saveUserData();
    renderExpenses();
    showAppMessage("Budget set to ₹" + budget + ". All expenses cleared and total reset.", "success");
}

function updateBudgetDisplay() {
    document.getElementById("budgetDisplay").innerText = budget;
}

// ============ EXPENSE FUNCTIONS ============

function addExpense() {
    let amount = document.getElementById("amount").value;
    let category = document.getElementById("category").value;
    let description = document.getElementById("description").value;
    let date = document.getElementById("date").value;

    if (!amount || !category || !description || !date) {
        showAppMessage("⚠️ Please fill all fields.", "error");
        return;
    }

    let expense = {
        id: Date.now(),
        amount: Number(amount),
        category: category,
        description: description,
        date: date,
        createdAt: new Date().toLocaleString()
    };

    expenses.push(expense);
    saveUserData();
    renderExpenses();

    // Clear form
    document.getElementById("amount").value = "";
    document.getElementById("category").value = "";
    document.getElementById("description").value = "";
    document.getElementById("date").value = new Date().toISOString().split('T')[0];

    showAppMessage("✅ Expense added successfully.", "success");
}

function deleteExpense(id) {
    expenses = expenses.filter(exp => exp.id !== id);
    saveUserData();
    renderExpenses();
    showAppMessage("Expense deleted successfully.", "success");
}

function editExpense(id) {
    let expense = expenses.find(exp => exp.id === id);
    if (expense) {
        document.getElementById("amount").value = expense.amount;
        document.getElementById("category").value = expense.category;
        document.getElementById("description").value = expense.description;
        document.getElementById("date").value = expense.date;
        
        // Add an update button temporarily
        let oldButton = document.querySelector(".btn-primary");
        let updateBtn = document.createElement("button");
        updateBtn.className = "btn btn-success";
        updateBtn.innerText = "💾 UPDATE EXPENSE";
        updateBtn.onclick = function() {
            updateExpense(id);
        };
        
        let cancelBtn = document.createElement("button");
        cancelBtn.className = "btn btn-secondary";
        cancelBtn.innerText = "❌ CANCEL";
        cancelBtn.style.marginTop = "10px";
        cancelBtn.style.width = "100%";
        cancelBtn.onclick = function() {
            document.getElementById("amount").value = "";
            document.getElementById("category").value = "";
            document.getElementById("description").value = "";
            document.getElementById("date").value = new Date().toISOString().split('T')[0];
            updateBtn.remove();
            cancelBtn.remove();
        };
        
        oldButton.parentNode.insertBefore(updateBtn, oldButton.nextSibling);
        updateBtn.parentNode.insertBefore(cancelBtn, updateBtn.nextSibling);
        oldButton.style.display = "none";
    }
}

function updateExpense(id) {
    let amount = document.getElementById("amount").value;
    let category = document.getElementById("category").value;
    let description = document.getElementById("description").value;
    let date = document.getElementById("date").value;

    if (!amount || !category || !description || !date) {
        showAppMessage("Please fill all fields.", "error");
        return;
    }

    let expenseIndex = expenses.findIndex(exp => exp.id === id);
    if (expenseIndex > -1) {
        expenses[expenseIndex].amount = Number(amount);
        expenses[expenseIndex].category = category;
        expenses[expenseIndex].description = description;
        expenses[expenseIndex].date = date;
        
        saveUserData();
        renderExpenses();
        
        // Reset form
        document.getElementById("amount").value = "";
        document.getElementById("category").value = "";
        document.getElementById("description").value = "";
        document.getElementById("date").value = new Date().toISOString().split('T')[0];
        
        showAppMessage("✅ Expense updated successfully.", "success");
    }
}

function getFilteredExpenses() {
    let search = document.getElementById("searchCategory").value.toLowerCase();
    let startDate = document.getElementById("startDate").value;

    return expenses.filter(exp => {
        // Category search
        if (search && !exp.category.toLowerCase().includes(search)) return false;

        // Date range filter (exp.date is YYYY-MM-DD)
        if (startDate) {
            let s = new Date(startDate);
            let d = new Date(exp.date);
            if (d < s) return false;
        }

        return true;
    });
}

function renderCategoryInsights(filteredExpenses) {
    // If no argument passed, compute from all expenses
    let list = filteredExpenses || expenses;
    let container = document.getElementById('categoryInsightsBody');
    if (!container) return;

    if (!list || list.length === 0) {
        container.innerHTML = '<p style="color:#666;">No expenses to analyze.</p>';
        return;
    }

    // Sum by category
    let map = {};
    list.forEach(exp => {
        let key = (exp.category || 'Others').trim();
        if (!map[key]) map[key] = 0;
        map[key] += Number(exp.amount) || 0;
    });

    // Convert to array and sort desc
    let arr = Object.keys(map).map(k => ({ category: k, total: map[k] }));
    arr.sort((a, b) => b.total - a.total);

    // Build HTML: top category + small table
    let html = '';
    html += `<p style="margin:0 0 8px 0;color:#333;"><strong>Top Category:</strong> ${arr[0].category} — ₹${arr[0].total}</p>`;
    html += '<div style="max-height:220px;overflow:auto;margin-top:8px;">';
    html += '<table style="width:100%;border-collapse:collapse;font-size:13px">';
    html += '<thead><tr style="background:#f3f4f6"><th style="padding:8px;text-align:left">Category</th><th style="padding:8px;text-align:right">Total</th></tr></thead>';
    html += '<tbody>';
    arr.forEach(item => {
        html += `<tr><td style="padding:8px">${item.category}</td><td style="padding:8px;text-align:right">₹${item.total}</td></tr>`;
    });
    html += '</tbody></table></div>';

    container.innerHTML = html;
}

function renderExpenses() {
    let tbody = document.getElementById("expenseBody");
    tbody.innerHTML = "";

    let filteredExpenses = getFilteredExpenses();
    let totalSpent = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    if (expenses.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #999;">No expenses added yet</td></tr>`;
        checkBudgetStatus(0);
        return;
    }

    if (filteredExpenses.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #999;">No expenses match your filters</td></tr>`;
        document.getElementById("total").innerText = totalSpent;
        checkBudgetStatus(totalSpent);
        return;
    }

    filteredExpenses.forEach((exp) => {
        tbody.innerHTML += `
            <tr>
                <td><strong>₹${exp.amount}</strong></td>
                <td>${exp.category}</td>
                <td>${exp.description}</td>
                <td>${exp.date}</td>
                <td>${exp.createdAt}</td>
                <td>
                    <button class="btn-edit" onclick="editExpense(${exp.id})">✏️ Edit</button>
                    <button class="btn-delete" onclick="deleteExpense(${exp.id})">🗑️ Delete</button>
                </td>
            </tr>
        `;
    });

    document.getElementById("total").innerText = totalSpent;
    checkBudgetStatus(totalSpent);
}

function checkBudgetStatus(totalSpent) {
    let alertMsg = document.getElementById("alertMessage");

    alertMsg.classList.remove("show", "warning", "success");

    if (budget > 0) {
        if (totalSpent > budget) {
            alertMsg.innerHTML = "⚠️ <strong>Budget Exceeded!</strong> You've spent ₹" + (totalSpent - budget) + " more than your budget.";
            alertMsg.classList.add("show", "warning");
        } else if (totalSpent > budget * 0.8) {
            alertMsg.innerHTML = "📊 You've spent " + Math.round((totalSpent / budget) * 100) + "% of your budget.";
            alertMsg.classList.add("show", "warning");
        }
    }
}

// ============ DARK MODE ============

function toggleDarkMode() {
    document.body.classList.toggle("dark");
    localStorage.setItem("darkMode", document.body.classList.contains("dark"));
}

// ============ EXPORT FUNCTIONS ============

function exportToPDF() {
    if (expenses.length === 0) {
        showAppMessage("No expenses to export.", "error");
        return;
    }

    let reportExpenses = expenses; // Export ALL expenses, not filtered
    let totalSpent = reportExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    let remaining = budget - totalSpent;

    // Create a simple element for html2pdf to capture
    let element = document.createElement('div');
    element.id = 'pdf-content';
    element.style.padding = '20px';
    element.style.fontFamily = 'Arial, sans-serif';
    
    // Title
    let title = document.createElement('h1');
    title.textContent = '💰 Budget Tracker Report';
    title.style.textAlign = 'center';
    title.style.color = '#667eea';
    title.style.marginBottom = '10px';
    element.appendChild(title);
    
    // User Info
    let userInfo = document.createElement('div');
    userInfo.style.textAlign = 'center';
    userInfo.style.marginBottom = '20px';
    userInfo.style.fontSize = '12px';
    userInfo.innerHTML = `
        <p><strong>User:</strong> ${currentUser.name} | <strong>Email:</strong> ${currentUser.email}</p>
        <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
    `;
    element.appendChild(userInfo);
    
    // Budget Summary Section
    let summaryTitle = document.createElement('h2');
    summaryTitle.textContent = 'Budget Summary';
    summaryTitle.style.marginTop = '20px';
    summaryTitle.style.marginBottom = '12px';
    summaryTitle.style.color = '#333';
    summaryTitle.style.borderBottom = '2px solid #667eea';
    summaryTitle.style.paddingBottom = '5px';
    element.appendChild(summaryTitle);
    
    let summaryDiv = document.createElement('div');
    summaryDiv.style.background = '#f0f0f0';
    summaryDiv.style.padding = '15px';
    summaryDiv.style.borderRadius = '8px';
    summaryDiv.style.marginBottom = '20px';
    summaryDiv.style.display = 'flex';
    summaryDiv.style.justifyContent = 'space-around';
    summaryDiv.style.flexWrap = 'wrap';
    
    [
        { label: 'Total Budget', value: budget },
        { label: 'Total Spent', value: totalSpent },
        { label: 'Remaining', value: remaining }
    ].forEach(item => {
        let itemDiv = document.createElement('div');
        itemDiv.style.textAlign = 'center';
        itemDiv.style.margin = '10px';
        itemDiv.innerHTML = `<strong style="color: #667eea; font-size: 13px; display: block; margin-bottom: 5px;">${item.label}</strong><span style="font-weight: bold; font-size: 16px;">₹${item.value}</span>`;
        summaryDiv.appendChild(itemDiv);
    });
    element.appendChild(summaryDiv);
    
    // Expenses Summary Table
    let expenseTitle = document.createElement('h2');
    expenseTitle.textContent = 'Expenses Summary';
    expenseTitle.style.marginTop = '20px';
    expenseTitle.style.marginBottom = '12px';
    expenseTitle.style.color = '#333';
    expenseTitle.style.borderBottom = '2px solid #667eea';
    expenseTitle.style.paddingBottom = '5px';
    element.appendChild(expenseTitle);
    
    let table = document.createElement('table');
    table.style.width = '100%';
    table.style.borderCollapse = 'collapse';
    table.style.marginBottom = '20px';
    
    // Table Head
    let thead = document.createElement('thead');
    let headerRow = document.createElement('tr');
    headerRow.style.background = '#667eea';
    headerRow.style.color = 'white';
    ['Amount', 'Category', 'Description', 'Date', 'Added At', 'Action'].forEach(header => {
        let th = document.createElement('th');
        th.textContent = header;
        th.style.padding = '10px';
        th.style.textAlign = 'left';
        th.style.fontSize = '12px';
        th.style.fontWeight = 'bold';
        th.style.borderBottom = '1px solid #667eea';
        headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);
    
    // Table Body
    let tbody = document.createElement('tbody');
    reportExpenses.forEach((exp, index) => {
        let row = document.createElement('tr');
        row.style.background = index % 2 === 0 ? '#ffffff' : '#f9f9f9';
        
        let cells = [
            `<strong>₹${exp.amount}</strong>`,
            exp.category,
            exp.description,
            exp.date,
                exp.createdAt,
                'Edit / Delete'
        ];
        
        cells.forEach(cellContent => {
            let td = document.createElement('td');
            td.innerHTML = cellContent;
            td.style.padding = '8px';
            td.style.borderBottom = '1px solid #ddd';
            td.style.fontSize = '11px';
            row.appendChild(td);
        });
        
        tbody.appendChild(row);
    });
    
    // Total Row
    let totalRow = document.createElement('tr');
    totalRow.style.background = '#e0e0e0';
    totalRow.style.fontWeight = 'bold';
    
    let totalCell = document.createElement('td');
    totalCell.innerHTML = `<strong>₹${totalSpent}</strong>`;
    totalCell.style.padding = '12px';
    totalCell.style.fontSize = '12px';
    totalRow.appendChild(totalCell);
    
    let totalLabelCell = document.createElement('td');
    totalLabelCell.innerHTML = '<strong>TOTAL EXPENSES</strong>';
    totalLabelCell.style.padding = '12px';
    totalLabelCell.style.fontSize = '12px';
    totalLabelCell.colSpan = 5;
    totalLabelCell.style.textAlign = 'right';
    totalLabelCell.style.paddingRight = '15px';
    totalRow.appendChild(totalLabelCell);
    
    tbody.appendChild(totalRow);
    table.appendChild(tbody);
    element.appendChild(table);
    
    // Footer
    let footer = document.createElement('div');
    footer.style.textAlign = 'center';
    footer.style.marginTop = '30px';
    footer.style.color = '#999';
    footer.style.fontSize = '10px';
    footer.innerHTML = '<p>This is an automatically generated report from Budget Tracker Application.</p>';
    element.appendChild(footer);
    
    // Export to PDF
    let opt = {
        margin: 10,
        filename: 'Budget_Report_' + new Date().getTime() + '.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
    };

    html2pdf().set(opt).from(element).save();
    showAppMessage("PDF exported successfully with expense details!", "success");
}

function exportPreview() {
        if (expenses.length === 0) {
                showAppMessage("No expenses to preview.", "error");
                return;
        }

        let reportExpenses = expenses; // show all
        let totalSpent = reportExpenses.reduce((sum, exp) => sum + exp.amount, 0);
        let remaining = budget - totalSpent;

        // Build a simple HTML preview (styles inline for reliability)
        let html = `<!doctype html>
        <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width,initial-scale=1">
                <title>Budget Report Preview</title>
                <style>
                    body{font-family:Arial,sans-serif;margin:20px;font-size:12px}
                    h1{color:#667eea;text-align:center}
                    h2{color:#333;margin-top:20px;border-bottom:2px solid #667eea;padding-bottom:5px}
                    .summary{background:#f0f0f0;padding:12px;border-radius:6px;display:flex;gap:20px;justify-content:space-around}
                    table{width:100%;border-collapse:collapse;margin-top:12px}
                    th{background:#667eea;color:#fff;padding:8px;text-align:left}
                    td{padding:8px;border-bottom:1px solid #ddd}
                    .total{background:#e0e0e0;font-weight:bold}
                    .download-btn{display:inline-block;margin:10px 0;padding:10px 14px;background:#10b981;color:#fff;border-radius:8px;text-decoration:none}
                </style>
            </head>
            <body>
                <h1>💰 Budget Tracker Report (Preview)</h1>
                <div style="text-align:center;color:#666;margin-bottom:12px">User: ${currentUser ? currentUser.name : ''} | Email: ${currentUser ? currentUser.email : ''} <br> Generated: ${new Date().toLocaleString()}</div>
                <div style="text-align:center"><a id="downloadPdf" class="download-btn" href="#">📥 Download PDF</a></div>
                <h2>Budget Summary</h2>
                <div class="summary">
                    <div><strong>Total Budget</strong><div>₹${budget}</div></div>
                    <div><strong>Total Spent</strong><div>₹${totalSpent}</div></div>
                    <div><strong>Remaining</strong><div>₹${remaining}</div></div>
                </div>
                <h2>Expenses Summary</h2>
                <table>
                    <thead>
                        <tr><th>Amount</th><th>Category</th><th>Description</th><th>Date</th><th>Added At</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                        ${reportExpenses.map(exp => `<tr><td>₹${exp.amount}</td><td>${exp.category}</td><td>${exp.description}</td><td>${exp.date}</td><td>${exp.createdAt || '-'}</td><td>Edit / Delete</td></tr>`).join('')}
                        <tr class="total"><td>₹${totalSpent}</td><td colspan="5" style="text-align:right;padding-right:12px">TOTAL EXPENSES</td></tr>
                    </tbody>
                </table>
                <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
                <script>
                    document.getElementById('downloadPdf').addEventListener('click', function(e){
                        e.preventDefault();
                        const element = document.body;
                        const opt = {
                            margin: 10,
                            filename: 'Budget_Report_' + Date.now() + '.pdf',
                            image: { type: 'jpeg', quality: 0.98 },
                            html2canvas: { scale: 2 },
                            jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
                        };
                        html2pdf().set(opt).from(element).save();
                    });
                </script>
            </body>
        </html>`;

        let w = window.open('', '_blank');
        w.document.open();
        w.document.write(html);
        w.document.close();
}


function exportToExcel() {
    if (expenses.length === 0) {
        showAppMessage("No expenses to export.", "error");
        return;
    }

    let csv = "Date,Category,Description,Amount,Added At\n";

    expenses.forEach(exp => {
        csv += `"${exp.date}","${exp.category}","${exp.description}",${exp.amount},"${exp.createdAt}"\n`;
    });

    csv += `\n\nSummary\n`;
    csv += `Total Budget,${budget}\n`;
    csv += `Total Spent,${expenses.reduce((sum, exp) => sum + exp.amount, 0)}\n`;
    csv += `Remaining,${budget - expenses.reduce((sum, exp) => sum + exp.amount, 0)}\n`;

    let blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    let link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Budget_Report_" + new Date().getTime() + ".csv";
    link.click();
}

// ============ HELPER FUNCTIONS ============

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
