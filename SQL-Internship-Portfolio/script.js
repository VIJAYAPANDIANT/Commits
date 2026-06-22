// --- APPLICATION CONTROLLER & DYNAMIC UI LOGIC ---

// Global Application State
let currentProject = null;
let currentSQLFile = null;

// DOM Elements
const projectNavList = document.getElementById('projectNavList');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');

const dashboardView = document.getElementById('dashboardView');
const explorerView = document.getElementById('explorerView');
const backToDashboardBtn = document.getElementById('backToDashboardBtn');

const majorHighlightGrid = document.getElementById('majorHighlightGrid');
const tasksGrid = document.getElementById('tasksGrid');
const tasksCountBadge = document.getElementById('tasksCountBadge');

const explorerProjName = document.getElementById('explorerProjName');
const explorerProjCat = document.getElementById('explorerProjCat');
const readmeContentArea = document.getElementById('readmeContentArea');
const sqlFileSelect = document.getElementById('sqlFileSelect');
const currentFileName = document.getElementById('currentFileName');
const sqlCodeDisplay = document.getElementById('sqlCodeDisplay');
const copyCodeBtn = document.getElementById('copyCodeBtn');

const runQueryBtn = document.getElementById('runQueryBtn');
const terminalStatus = document.getElementById('terminalStatus');
const terminalMeta = document.getElementById('terminalMeta');
const terminalResultTable = document.getElementById('terminalResultTable');
const terminalTableWrapper = document.getElementById('terminalTableWrapper');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // 1. Populate Projects lists & Grids
    renderProjectsList();
    renderDashboard();

    // 2. Setup Events
    setupEventListeners();

    // 3. Set Active default
    if (PROJECTS_DATA && PROJECTS_DATA.length > 0) {
        // Find major project to show if clicked, but initially show dashboard
        showView('dashboard');
    }
});

// Switch Views
function showView(view) {
    if (view === 'dashboard') {
        dashboardView.classList.add('active');
        explorerView.classList.remove('active');
        
        // Remove active class from sidebar nav
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
        
        // Reset scroll position on main content
        document.querySelector('.main-content').scrollTop = 0;
    } else {
        dashboardView.classList.remove('active');
        explorerView.classList.add('active');
        document.querySelector('.main-content').scrollTop = 0;
    }
}

// Render Sidebar Navigation
function renderProjectsList(filterText = '', filterCategory = 'all') {
    projectNavList.innerHTML = '';
    
    // Group projects by category
    const majorProjects = PROJECTS_DATA.filter(p => p.category === "Major Project");
    const taskProjects = PROJECTS_DATA.filter(p => p.category === "Internship Task");

    // Match Search & Filter
    const matchesFilter = (p) => {
        const matchesSearch = p.displayName.toLowerCase().includes(filterText.toLowerCase()) || 
                              p.readme.toLowerCase().includes(filterText.toLowerCase()) ||
                              p.sqlFiles.some(f => f.name.toLowerCase().includes(filterText.toLowerCase()));
        
        if (filterCategory === 'all') return matchesSearch;
        if (filterCategory === 'major') return p.category === "Major Project" && matchesSearch;
        if (filterCategory === 'tasks') return p.category === "Internship Task" && matchesSearch;
        return matchesSearch;
    };

    const filteredMajors = majorProjects.filter(matchesFilter);
    const filteredTasks = taskProjects.filter(matchesFilter);

    // Render Major Projects Group
    if (filteredMajors.length > 0) {
        const titleDiv = document.createElement('div');
        titleDiv.className = 'nav-group-title';
        titleDiv.textContent = 'Major Systems';
        projectNavList.appendChild(titleDiv);

        filteredMajors.forEach(proj => {
            const item = createNavItem(proj);
            projectNavList.appendChild(item);
        });
    }

    // Render Tasks Group
    if (filteredTasks.length > 0) {
        const titleDiv = document.createElement('div');
        titleDiv.className = 'nav-group-title';
        titleDiv.textContent = 'SQL Internship Tasks';
        projectNavList.appendChild(titleDiv);

        filteredTasks.forEach(proj => {
            const item = createNavItem(proj);
            projectNavList.appendChild(item);
        });
    }

    if (filteredMajors.length === 0 && filteredTasks.length === 0) {
        const noResults = document.createElement('div');
        noResults.className = 'nav-item';
        noResults.style.cursor = 'default';
        noResults.style.color = 'var(--text-muted)';
        noResults.textContent = 'No matching items found';
        projectNavList.appendChild(noResults);
    }
}

function createNavItem(project) {
    const item = document.createElement('div');
    item.className = 'nav-item';
    item.dataset.id = project.id;
    if (currentProject && currentProject.id === project.id) {
        item.classList.add('active');
    }

    const nameSpan = document.createElement('span');
    nameSpan.textContent = project.category === "Internship Task" ? `Task ${project.taskNumber}` : project.displayName;
    item.appendChild(nameSpan);

    const badge = document.createElement('span');
    badge.className = 'task-badge';
    badge.textContent = `${project.sqlFiles.length} SQL`;
    item.appendChild(badge);

    item.addEventListener('click', () => {
        selectProject(project.id);
    });

    return item;
}

// Render Dashboard View
function renderDashboard() {
    majorHighlightGrid.innerHTML = '';
    tasksGrid.innerHTML = '';

    const majorProjects = PROJECTS_DATA.filter(p => p.category === "Major Project");
    const taskProjects = PROJECTS_DATA.filter(p => p.category === "Internship Task");

    // Populate Major Cards
    majorProjects.forEach(proj => {
        const card = document.createElement('div');
        card.className = 'project-card';
        card.addEventListener('click', () => selectProject(proj.id));

        // Get preview description from README
        let preview = "Comprehensive SQL schema design and analysis setup.";
        if (proj.displayName.includes("COVID-19")) {
            preview = "Global pandemic data analysis tracking daily cases, vaccinations, and 7-day rolling averages.";
        } else if (proj.displayName.includes("Airline")) {
            preview = "Database architecture model for booking, seat management, and airline operations support.";
        } else if (proj.displayName.includes("Hospital")) {
            preview = "Multi-relational patient, admission, appointment, and billing control systems.";
        } else if (proj.displayName.includes("Online Retail")) {
            preview = "Transaction design database mapping customer sales, order tracking, and store revenues.";
        }

        card.innerHTML = `
            <div class="card-top">
                <div class="card-meta">
                    <span class="category-pill">Major Architecture</span>
                    <span class="file-count"><i class="fa-solid fa-file-code"></i> ${proj.sqlFiles.length} Queries</span>
                </div>
                <h3>${proj.displayName}</h3>
                <p>${preview}</p>
            </div>
            <div class="card-footer">
                <span class="view-project-link">Explore Architecture <i class="fa-solid fa-arrow-right"></i></span>
                ${proj.githubRepo ? `<a href="${proj.githubRepo}" target="_blank" class="card-github-link" onclick="event.stopPropagation()"><i class="fa-brands fa-github"></i> Source</a>` : ''}
            </div>
        `;
        majorHighlightGrid.appendChild(card);
    });

    // Populate Tasks Grid
    taskProjects.forEach(proj => {
        const card = document.createElement('div');
        card.className = 'task-card';
        card.addEventListener('click', () => selectProject(proj.id));

        // Get brief summary of task based on taskNumber
        let summary = "SQL operations and exercises.";
        if (proj.taskNumber === 1) summary = "Basic table creations and constraint setups.";
        if (proj.taskNumber === 2) summary = "Schema modifications, column alterations, and constraint tests.";
        if (proj.taskNumber === 3) summary = "Relational primary keys, foreign keys, and referential integrity.";
        if (proj.taskNumber === 4) summary = "Advanced indexing and index optimization techniques.";
        if (proj.taskNumber === 5) summary = "Aggregates, GROUP BY operations, and conditional filters.";
        if (proj.taskNumber === 6) summary = "Multi-table inner joins, outer joins, and union blocks.";
        if (proj.taskNumber === 7) summary = "Subqueries, nested select filters, and exists operations.";
        if (proj.taskNumber === 8) summary = "SQL views, materializations, and dynamic data abstraction.";
        if (proj.taskNumber === 9) summary = "Common Table Expressions (CTEs) and recursive query layouts.";
        if (proj.taskNumber === 10) summary = "Window functions, rankings, partitions, and lags.";
        if (proj.taskNumber === 11) summary = "Stored procedures, input variables, and execute operations.";
        if (proj.taskNumber === 12) summary = "User Defined Functions (UDFs) and transaction boundaries.";
        if (proj.taskNumber === 13) summary = "Database triggers, auditing logs, and automatic fields.";
        if (proj.taskNumber === 14) summary = "SQL error handling, try-catch scopes, and rollbacks.";
        if (proj.taskNumber === 15) summary = "Performance profiling, query execution plan reads.";
        if (proj.taskNumber === 16) summary = "Complex case studies and end-to-end database builds.";

        card.innerHTML = `
            <div class="task-card-header">
                <span class="task-index">Task ${proj.taskNumber}</span>
                <span class="file-count"><i class="fa-solid fa-file-code"></i> ${proj.sqlFiles.length} File</span>
            </div>
            <h4>${proj.displayName}</h4>
            <p>${summary}</p>
            <div class="task-card-footer" style="display: flex; justify-content: space-between; align-items: center; margin-top: 12px; border-top: 1px solid var(--border-glass); padding-top: 10px;">
                <span class="view-project-link" style="font-size: 11px;">View Task <i class="fa-solid fa-arrow-right"></i></span>
                ${proj.githubRepo ? `<a href="${proj.githubRepo}" target="_blank" class="card-github-link" onclick="event.stopPropagation()" style="font-size: 11px;"><i class="fa-brands fa-github"></i> Source</a>` : ''}
            </div>
        `;
        tasksGrid.appendChild(card);
    });

    tasksCountBadge.textContent = `${taskProjects.length} Tasks`;
}

// Select a Project
function selectProject(projectId) {
    const project = PROJECTS_DATA.find(p => p.id === projectId);
    if (!project) return;

    currentProject = project;

    // Highlight sidebar nav item
    document.querySelectorAll('.nav-item').forEach(el => {
        if (el.dataset.id === projectId) {
            el.classList.add('active');
        } else {
            el.classList.remove('active');
        }
    });

    // Populate Explorer Header
    explorerProjName.textContent = project.displayName;
    explorerProjCat.textContent = project.category;
    explorerProjCat.className = 'category-pill';
    if (project.category === "Major Project") {
        explorerProjCat.classList.add('major-cat');
    }

    // Configure GitHub Repository Link
    const gitLinkEl = document.getElementById('explorerProjGitLink');
    if (project.githubRepo) {
        gitLinkEl.href = project.githubRepo;
        gitLinkEl.style.display = 'inline-flex';
    } else {
        gitLinkEl.style.display = 'none';
    }

    // Render README Markdown
    renderMarkdown(project.readme);

    // Populate SQL file selection dropdown
    sqlFileSelect.innerHTML = '';
    if (project.sqlFiles && project.sqlFiles.length > 0) {
        project.sqlFiles.forEach(file => {
            const opt = document.createElement('option');
            opt.value = file.name;
            opt.textContent = file.path;
            sqlFileSelect.appendChild(opt);
        });
        // Select first SQL file
        selectSQLFile(project.sqlFiles[0].name);
    } else {
        // No SQL files
        sqlFileSelect.innerHTML = '<option value="">No SQL files</option>';
        sqlCodeDisplay.textContent = '-- No SQL queries available in this repository.';
        currentFileName.textContent = 'empty.sql';
        Prism.highlightElement(sqlCodeDisplay);
        clearTerminal();
    }

    showView('explorer');
}

// Select SQL File in viewer
function selectSQLFile(fileName) {
    if (!currentProject) return;
    const file = currentProject.sqlFiles.find(f => f.name === fileName);
    if (!file) return;

    currentSQLFile = file;
    currentFileName.textContent = file.name;
    sqlCodeDisplay.textContent = file.content;
    
    // Highlight syntax
    Prism.highlightElement(sqlCodeDisplay);

    // Reset terminal state
    clearTerminal();
}

// Pre-process and render Markdown containing alerts
function renderMarkdown(markdownText) {
    if (!markdownText) {
        readmeContentArea.innerHTML = '<p class="text-muted">No documentation file found.</p>';
        return;
    }

    // Process GitHub-style alerts in markdown
    // > [!NOTE] -> <blockquote class="markdown-alert-note">
    let processedMarkdown = markdownText;
    
    const alertTypes = ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION'];
    
    alertTypes.forEach(type => {
        const regex = new RegExp(`> \\[\\!${type}\\]\\s*`, 'gi');
        processedMarkdown = processedMarkdown.replace(regex, `> **${type}:** `);
    });

    // Convert Markdown to HTML
    let htmlContent = marked.parse(processedMarkdown);

    // Now inject CSS classes into blockquotes that contain **NOTE:** etc.
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = htmlContent;

    const blockquotes = tempDiv.querySelectorAll('blockquote');
    blockquotes.forEach(bq => {
        const innerText = bq.innerText.trim();
        if (innerText.startsWith('NOTE:')) {
            bq.className = 'markdown-alert-note';
            bq.innerHTML = bq.innerHTML.replace('<strong>NOTE:</strong>', '<strong><i class="fa-solid fa-circle-info"></i> Note</strong>');
        } else if (innerText.startsWith('TIP:')) {
            bq.className = 'markdown-alert-tip';
            bq.innerHTML = bq.innerHTML.replace('<strong>TIP:</strong>', '<strong><i class="fa-solid fa-lightbulb"></i> Tip</strong>');
        } else if (innerText.startsWith('IMPORTANT:')) {
            bq.className = 'markdown-alert-important';
            bq.innerHTML = bq.innerHTML.replace('<strong>IMPORTANT:</strong>', '<strong><i class="fa-solid fa-circle-exclamation"></i> Important</strong>');
        } else if (innerText.startsWith('WARNING:')) {
            bq.className = 'markdown-alert-warning';
            bq.innerHTML = bq.innerHTML.replace('<strong>WARNING:</strong>', '<strong><i class="fa-solid fa-triangle-exclamation"></i> Warning</strong>');
        } else if (innerText.startsWith('CAUTION:')) {
            bq.className = 'markdown-alert-caution';
            bq.innerHTML = bq.innerHTML.replace('<strong>CAUTION:</strong>', '<strong><i class="fa-solid fa-circle-xmark"></i> Caution</strong>');
        }
    });

    readmeContentArea.innerHTML = tempDiv.innerHTML;
}

// Setup Event Handlers
function setupEventListeners() {
    // Search Box
    searchInput.addEventListener('input', (e) => {
        const searchVal = e.target.value;
        const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
        renderProjectsList(searchVal, activeFilter);
    });

    // Filter Buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filterVal = btn.dataset.filter;
            const searchVal = searchInput.value;
            renderProjectsList(searchVal, filterVal);
        });
    });

    // Back to Overview Button
    backToDashboardBtn.addEventListener('click', () => {
        showView('dashboard');
    });

    // Code Dropdown selection
    sqlFileSelect.addEventListener('change', (e) => {
        selectSQLFile(e.target.value);
    });

    // Copy Code Button
    copyCodeBtn.addEventListener('click', () => {
        if (!sqlCodeDisplay.textContent) return;
        
        navigator.clipboard.writeText(sqlCodeDisplay.textContent).then(() => {
            const originalHtml = copyCodeBtn.innerHTML;
            copyCodeBtn.innerHTML = '<i class="fa-solid fa-check" style="color: var(--accent-emerald)"></i> Copied!';
            setTimeout(() => {
                copyCodeBtn.innerHTML = originalHtml;
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
        });
    });

    // Run Query button
    runQueryBtn.addEventListener('click', () => {
        simulateQueryExecution();
    });
}

// Clear Terminal console UI
function clearTerminal() {
    terminalStatus.textContent = 'Ready';
    terminalStatus.className = 'terminal-status';
    terminalMeta.innerHTML = '<span>Console connected to SQL Database Server v8.0</span>';
    terminalResultTable.innerHTML = `
        <thead>
            <tr><th>Message</th></tr>
        </thead>
        <tbody>
            <tr><td>Select a query above and click "Run Query Simulator" to view output.</td></tr>
        </tbody>
    `;
}

// --- SQL QUERY EXECUTION SIMULATOR ---
function simulateQueryExecution() {
    if (!currentSQLFile) return;

    terminalStatus.textContent = 'Executing...';
    terminalStatus.className = 'terminal-status running';
    
    // Simulate latency
    setTimeout(() => {
        const result = getSimulatedData(currentProject.id, currentSQLFile.name);
        
        // Update Terminal Header
        const execTime = (Math.random() * (1.2 - 0.05) + 0.05).toFixed(3);
        terminalStatus.textContent = 'Success';
        terminalStatus.className = 'terminal-status';
        
        terminalMeta.innerHTML = `
            <span><strong>Status:</strong> Query completed successfully</span>
            <span style="margin-left: 20px"><strong>Rows:</strong> ${result.rows.length}</span>
            <span style="margin-left: 20px"><strong>Time:</strong> ${execTime} ms</span>
        `;

        // Render Table Headers
        let tableHeaderHTML = '<tr>';
        result.headers.forEach(h => {
            tableHeaderHTML += `<th>${h}</th>`;
        });
        tableHeaderHTML += '</tr>';

        // Render Table Rows
        let tableBodyHTML = '';
        if (result.rows.length === 0) {
            tableBodyHTML = `<tr><td colspan="${result.headers.length}" style="text-align: center; color: var(--text-muted);">Empty set (no rows returned)</td></tr>`;
        } else {
            result.rows.forEach(row => {
                tableBodyHTML += '<tr>';
                row.forEach(cell => {
                    tableBodyHTML += `<td>${cell}</td>`;
                });
                tableBodyHTML += '</tr>';
            });
        }

        terminalResultTable.innerHTML = `
            <thead>${tableHeaderHTML}</thead>
            <tbody>${tableBodyHTML}</tbody>
        `;

    }, 600);
}

// Custom Mock Data Bank
function getSimulatedData(projectId, sqlName) {
    // Check for DDL / Insert Operations
    const contentUpper = currentSQLFile.content.toUpperCase();
    const isDDL = contentUpper.includes('CREATE TABLE') || 
                  contentUpper.includes('ALTER TABLE') || 
                  contentUpper.includes('DROP TABLE') || 
                  contentUpper.includes('CREATE DATABASE') ||
                  contentUpper.includes('CREATE VIEW') ||
                  contentUpper.includes('CREATE PROCEDURE');
                  
    const isInsert = contentUpper.includes('INSERT INTO') || 
                    contentUpper.includes('UPDATE ') || 
                    contentUpper.includes('DELETE FROM');

    if (isDDL) {
        return {
            headers: ["Operation", "Status", "Details"],
            rows: [
                ["SCHEMA BUILD", "SUCCESS", `Structure modified/created successfully in SQL database`],
                ["DDL EXECUTOR", "OK", `Object ${sqlName} parsed and active`]
            ]
        };
    }

    if (isInsert) {
        return {
            headers: ["Execution Status", "Rows Affected", "Database Code"],
            rows: [
                ["TRANSACTION COMMIT", "1 row(s) affected", "SQL_SUCCESS_COMMIT"],
                ["AUTO_INCREMENT_ID", "Last inserted ID: " + Math.floor(Math.random() * 100 + 10), "INTEGRITY_CHECK_PASS"]
            ]
        };
    }

    // Default Fallback mapping based on projects
    // COVID-19 Analytics Mock Outputs
    if (projectId.includes("covid-19")) {
        if (sqlName.includes("top") || sqlName.includes("countries")) {
            return {
                headers: ["Rank", "Country", "Total Cases", "Total Deaths", "Population", "Mortality Rate"],
                rows: [
                    ["1", "United States", "103,436,829", "1,127,152", "331,893,745", "1.09%"],
                    ["2", "India", "44,690,738", "530,779", "1,408,044,253", "1.19%"],
                    ["3", "France", "39,866,718", "166,176", "67,413,000", "0.42%"],
                    ["4", "Germany", "38,249,060", "168,935", "83,129,285", "0.44%"],
                    ["5", "Brazil", "37,076,053", "699,276", "214,326,155", "1.89%"]
                ]
            };
        }
        if (sqlName.includes("death") || sqlName.includes("mortality")) {
            return {
                headers: ["Country", "Total Cases", "Total Deaths", "Death Percentage (%)"],
                rows: [
                    ["Yemen", "11,945", "2,159", "18.07%"],
                    ["Sudan", "63,742", "4,994", "7.83%"],
                    ["Syria", "57,423", "3,163", "5.51%"],
                    ["Somalia", "27,318", "1,361", "4.98%"],
                    ["Peru", "4,486,000", "219,000", "4.88%"]
                ]
            };
        }
        if (sqlName.includes("rolling") || sqlName.includes("average")) {
            return {
                headers: ["Country", "Date", "Daily New Cases", "7-Day Rolling Average"],
                rows: [
                    ["Canada", "2021-04-10", "8,204", "7,841.4"],
                    ["Canada", "2021-04-11", "7,562", "7,912.8"],
                    ["Canada", "2021-04-12", "9,122", "8,091.2"],
                    ["Canada", "2021-04-13", "8,409", "8,202.6"],
                    ["Canada", "2021-04-14", "8,812", "8,321.0"]
                ]
            };
        }
        // General query select from covid_data
        return {
            headers: ["record_date", "country", "total_cases", "new_cases", "total_deaths", "population"],
            rows: [
                ["2021-08-15", "United States", "36,839,200", "124,500", "622,410", "331,893,745"],
                ["2021-08-15", "India", "32,225,513", "32,937", "431,642", "1,408,044,253"],
                ["2021-08-15", "Brazil", "20,350,142", "14,471", "568,788", "214,326,155"],
                ["2021-08-15", "United Kingdom", "6,268,223", "26,750", "130,953", "67,327,000"]
            ]
        };
    }

    // Airline Reservation System Mock Outputs
    if (projectId.includes("airline")) {
        if (sqlName.includes("setup") || sqlName.includes("table")) {
            return {
                headers: ["Tables Created", "Constraints Configured", "Indices Count"],
                rows: [
                    ["airports, flights, passengers, bookings, seats", "FOREIGN KEY (flight_id), FOREIGN KEY (passenger_id)", "6 Indexes"],
                    ["airline_staff, pilot_assignments", "PRIMARY KEY, UNIQUE(email)", "3 Indexes"]
                ]
            };
        }
        // Search/Select flights query
        return {
            headers: ["flight_id", "flight_number", "origin", "destination", "departure_time", "status", "price ($)"],
            rows: [
                ["101", "AA-204", "JFK", "LAX", "2026-07-01 08:30:00", "ON TIME", "340.00"],
                ["102", "LH-430", "FRA", "ORD", "2026-07-01 10:15:00", "ON TIME", "780.00"],
                ["103", "EK-201", "DXB", "JFK", "2026-07-01 14:00:00", "DELAYED (20m)", "1,250.00"],
                ["104", "SQ-022", "SIN", "EWR", "2026-07-01 23:35:00", "ON TIME", "1,890.00"]
            ]
        };
    }

    // Hospital Management Database Mock Outputs
    if (projectId.includes("hospital")) {
        if (sqlName.includes("schema")) {
            return {
                headers: ["Tables initialized", "Foreign Keys", "Database Engine"],
                rows: [
                    ["patients, doctors, appointments, medical_records, bills", "patient_id references patients(id), doctor_id references doctors(id)", "InnoDB"],
                    ["staff, departments, prescriptions", "dept_id references departments(id)", "InnoDB"]
                ]
            };
        }
        if (sqlName.includes("report") || sqlName.includes("queries") || sqlName.includes("03")) {
            return {
                headers: ["Doctor Name", "Specialization", "Appointments Count", "Total Billing ($)"],
                rows: [
                    ["Dr. Sarah Jenkins", "Cardiology", "42", "14,500.00"],
                    ["Dr. Matthew Vance", "Pediatrics", "38", "5,700.00"],
                    ["Dr. Elena Rostova", "Neurology", "29", "18,900.00"],
                    ["Dr. David Kim", "Orthopedics", "35", "11,200.00"]
                ]
            };
        }
        return {
            headers: ["patient_id", "patient_name", "age", "gender", "admit_date", "discharge_status"],
            rows: [
                ["1", "John Doe", "45", "Male", "2026-06-15", "Discharged"],
                ["2", "Alice Smith", "28", "Female", "2026-06-18", "Under Observation"],
                ["3", "Robert Chen", "67", "Male", "2026-06-20", "Admitted"]
            ]
        };
    }

    // Online Retail Sales Database Design Mock Outputs
    if (projectId.includes("retail") || projectId.includes("sales")) {
        if (sqlName.includes("queries") || sqlName.includes("revenue")) {
            return {
                headers: ["Product Category", "Items Sold", "Gross Revenue ($)", "Average Order Value ($)"],
                rows: [
                    ["Electronics", "1,420", "284,000.00", "200.00"],
                    ["Apparel", "3,890", "116,700.00", "30.00"],
                    ["Home & Kitchen", "2,110", "84,400.00", "40.00"],
                    ["Books & Media", "5,200", "52,000.00", "10.00"]
                ]
            };
        }
        return {
            headers: ["order_id", "customer_name", "order_date", "total_amount ($)", "payment_status"],
            rows: [
                ["98701", "Mark Johnson", "2026-06-22 10:14:32", "150.00", "Paid"],
                ["98702", "Samantha Reed", "2026-06-22 11:22:05", "45.99", "Paid"],
                ["98703", "Daniel K.", "2026-06-22 12:05:41", "890.00", "Pending"]
            ]
        };
    }

    // SQL Internship Tasks (1 - 16) Mock Outputs
    // Task 1: Basic Create
    if (projectId.includes("task1") && !projectId.includes("task10") && !projectId.includes("task11") && !projectId.includes("task12") && !projectId.includes("task13") && !projectId.includes("task14") && !projectId.includes("task15") && !projectId.includes("task16")) {
        return {
            headers: ["Database Created", "Tables Included", "Constraint Status"],
            rows: [
                ["sql_internship_db", "students, departments", "Active"]
            ]
        };
    }

    // Task 2: Alters & Constraint Check
    if (projectId.includes("task2")) {
        return {
            headers: ["id", "name", "email", "mobile_number", "dob"],
            rows: [
                ["1", "Arun Kumar", "arun@gmail.com", "9876543210", "2003-05-10"],
                ["2", "Priya Sen", "priya@gmail.com", "8765432109", "2002-11-24"],
                ["3", "Vijayapandian T", "vijay@internship.in", "7654321098", "2004-01-15"]
            ]
        };
    }

    // Task 3: Keys & Relations
    if (projectId.includes("task3")) {
        return {
            headers: ["constraint_name", "table_name", "column_name", "referenced_table", "referenced_column"],
            rows: [
                ["fk_student_dept", "students", "dept_id", "departments", "id"],
                ["fk_enrollment_student", "enrollments", "student_id", "students", "id"],
                ["fk_enrollment_course", "enrollments", "course_id", "courses", "id"]
            ]
        };
    }

    // Task 4: Indexes
    if (projectId.includes("task4")) {
        return {
            headers: ["table_name", "index_name", "column_name", "index_type", "is_unique"],
            rows: [
                ["students", "idx_student_email", "email", "BTREE", "YES"],
                ["students", "idx_student_name", "name", "BTREE", "NO"],
                ["enrollments", "idx_enroll_date", "enrollment_date", "BTREE", "NO"]
            ]
        };
    }

    // Task 5: Aggregates & Group By
    if (projectId.includes("task5")) {
        return {
            headers: ["Department", "Student Count", "Average Grade Score", "Highest Grade"],
            rows: [
                ["Computer Science", "142", "84.3", "99"],
                ["Electrical Engineering", "98", "79.8", "95"],
                ["Mechanical Engineering", "75", "76.4", "92"],
                ["Business Administration", "110", "81.2", "97"]
            ]
        };
    }

    // Task 6: Joins
    if (projectId.includes("task6")) {
        return {
            headers: ["Student Name", "Department Name", "Course Title", "Professor"],
            rows: [
                ["Vijayapandian T", "Computer Science", "Advanced Database Systems", "Dr. Jenkins"],
                ["Arun Kumar", "Computer Science", "Advanced Database Systems", "Dr. Jenkins"],
                ["Priya Sen", "Electrical Engineering", "Digital Circuits", "Dr. Vance"]
            ]
        };
    }

    // Task 7: Subqueries
    if (projectId.includes("task7")) {
        return {
            headers: ["Student Name", "Grade Score", "Dept Average Grade", "Comparison Status"],
            rows: [
                ["Vijayapandian T", "94", "84.3", "ABOVE DEPARTMENT AVG"],
                ["Arun Kumar", "88", "84.3", "ABOVE DEPARTMENT AVG"],
                ["Rohan Sharma", "72", "84.3", "BELOW DEPARTMENT AVG"]
            ]
        };
    }

    // Task 8: Views
    if (projectId.includes("task8")) {
        return {
            headers: ["view_name", "underlying_tables", "columns_exposed", "status"],
            rows: [
                ["vw_student_grade_profiles", "students, enrollments, grades", "student_id, full_name, average_gpa", "VALID/ACTIVE"],
                ["vw_department_allocations", "departments, budgets", "dept_id, name, budget, staff_headcount", "VALID/ACTIVE"]
            ]
        };
    }

    // Task 9: CTEs
    if (projectId.includes("task9")) {
        return {
            headers: ["Employee ID", "Employee Name", "Manager Name", "Hierarchy Level", "Organizational Path"],
            rows: [
                ["1001", "Elena Rostova", "CEO Office", "Level 1", "/CEO/Rostova"],
                ["1004", "David Vance", "Elena Rostova", "Level 2", "/CEO/Rostova/Vance"],
                ["1012", "Alice Johnson", "David Vance", "Level 3", "/CEO/Rostova/Vance/Johnson"]
            ]
        };
    }

    // Task 10: Window Functions
    if (projectId.includes("task10")) {
        return {
            headers: ["Student Name", "Dept", "GPA", "Dept Rank", "Dense Rank", "Prior Student GPA Delta"],
            rows: [
                ["Vijayapandian T", "CS", "3.95", "1", "1", "0.00 (Max)"],
                ["Arun Kumar", "CS", "3.88", "2", "2", "-0.07"],
                ["Anjali Rao", "CS", "3.88", "2", "2", "0.00"],
                ["Rohan Sharma", "CS", "3.42", "4", "3", "-0.46"]
            ]
        };
    }

    // Task 11: Stored Procedures
    if (projectId.includes("task11")) {
        return {
            headers: ["Procedure Name", "Parameter Input Map", "Output Logs", "Execution Code"],
            rows: [
                ["sp_enroll_student_transaction", "IN student_id=204, IN course_id=12, OUT status", "ENROLLMENT_SUCCESS; FEE_COLLECTED: $400", "0 (SUCCESS)"]
            ]
        };
    }

    // Task 12: UDFs
    if (projectId.includes("task12")) {
        return {
            headers: ["input_value", "function_applied", "output_val", "type"],
            rows: [
                ["2003-05-10", "fn_calculate_age_from_dob()", "23", "INTEGER"],
                ["arun@gmail.com", "fn_validate_email_structure()", "1 (Valid)", "BOOLEAN"]
            ]
        };
    }

    // Task 13: Triggers
    if (projectId.includes("task13")) {
        return {
            headers: ["trigger_name", "event_triggered", "table_impacted", "action_logged_in_audit_table"],
            rows: [
                ["trg_students_audit_insert", "AFTER INSERT", "students", "New student registered: ID 104"],
                ["trg_students_audit_update", "AFTER UPDATE", "students", "Student ID 102 email updated to priya_new@gmail.com"]
            ]
        };
    }

    // Task 14: Error Handling
    if (projectId.includes("task14")) {
        return {
            headers: ["transaction_status", "error_code", "error_message_captured", "rollback_occurred"],
            rows: [
                ["ROLLED_BACK", "1452", "Cannot add or update a child row: a foreign key constraint fails", "YES (Data Integrity Safeguarded)"]
            ]
        };
    }

    // Task 15: Performance Tuning
    if (projectId.includes("task15")) {
        return {
            headers: ["select_type", "table", "type", "possible_keys", "key", "rows_scanned", "Extra"],
            rows: [
                ["SIMPLE", "enrollments", "ref", "idx_enroll_course", "idx_enroll_course", "8 rows", "Using index condition"],
                ["SIMPLE", "students", "eq_ref", "PRIMARY", "PRIMARY", "1 row", "Using where"]
            ]
        };
    }

    // Task 16: Case Studies
    if (projectId.includes("task16")) {
        return {
            headers: ["Case Study Area", "Database Objects Configured", "Integrity Metric Check", "Status"],
            rows: [
                ["Corporate Inventory & Sales Analysis", "8 tables, 4 triggers, 2 procedures", "Referential constraint pass (100%)", "Active"]
            ]
        };
    }

    // General fallback for unknown sql query / selection
    return {
        headers: ["id", "object_name", "status_code", "message"],
        rows: [
            ["1", sqlName, "SQL_QUERY_SUCCESS", "Data fetched from simulated table schema."]
        ]
    };
}
