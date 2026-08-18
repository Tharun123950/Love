/* ==========================================
   ADMIN DASHBOARD CORE LOGIC
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- State and DOM Elements ---
    const adminLoginSection = document.getElementById('admin-login-section');
    const adminDashboardSection = document.getElementById('admin-dashboard-section');
    const adminLoginForm = document.getElementById('admin-login-form');
    const adminPasswordInput = document.getElementById('admin-password');
    const adminLoginError = document.getElementById('admin-login-error');
    
    // Stats elements
    const statTotalVisits = document.getElementById('stat-total-visits');
    const statLoveYes = document.getElementById('stat-love-yes');
    const statMarriageYes = document.getElementById('stat-marriage-yes');
    const statNoAttempts = document.getElementById('stat-no-attempts');
    
    // Table/Cards elements
    const responsesTableBody = document.getElementById('responses-table-body');
    const responsesMobileCards = document.getElementById('responses-mobile-cards');
    
    // Modal elements
    const confirmModal = document.getElementById('confirm-modal');
    const modalCancelBtn = document.getElementById('modal-cancel-btn');
    const modalDeleteBtn = document.getElementById('modal-delete-btn');
    
    // Control Buttons
    const adminLogoutBtn = document.getElementById('admin-logout-btn');
    const btnRefresh = document.getElementById('btn-refresh');
    const btnExport = document.getElementById('btn-export');
    const btnClear = document.getElementById('btn-clear');
    const loadDemoDataBtn = document.getElementById('load-demo-data-btn');
    
    // Credentials
    const VALID_ADMIN_PASSWORD = "admin@2009";

    // --- 1. SETUP EVENT LISTENERS ---
    adminLoginForm.addEventListener('submit', handleAdminLogin);
    adminLogoutBtn.addEventListener('click', handleLogout);
    btnRefresh.addEventListener('click', updateDashboard);
    btnExport.addEventListener('click', exportCSV);
    
    // Clear data modal events
    btnClear.addEventListener('click', showClearModal);
    modalCancelBtn.addEventListener('click', hideClearModal);
    modalDeleteBtn.addEventListener('click', clearAllData);
    
    // Debug loader
    loadDemoDataBtn.addEventListener('click', loadDemoData);

    // --- 2. ADMIN LOGIN HANDLING ---
    function handleAdminLogin() {
        const password = adminPasswordInput.value;
        
        if (password === VALID_ADMIN_PASSWORD) {
            adminLoginError.classList.add('hidden');
            adminPasswordInput.value = ""; // Clear password field
            
            // Switch views
            adminLoginSection.classList.add('hidden');
            adminLoginSection.classList.remove('active');
            adminDashboardSection.classList.remove('hidden');
            adminDashboardSection.classList.add('active');
            
            // Render dashboard stats and tables
            updateDashboard();
        } else {
            adminLoginError.classList.remove('hidden');
            
            // Animate card shake
            const card = adminLoginSection.querySelector('.login-card');
            card.style.animation = 'none';
            void card.offsetWidth; // Trigger reflow
            card.style.animation = 'shake 0.4s ease';
        }
    }

    function handleLogout() {
        adminDashboardSection.classList.add('hidden');
        adminDashboardSection.classList.remove('active');
        adminLoginSection.classList.remove('hidden');
        adminLoginSection.classList.add('active');
    }

    // --- 3. DASHBOARD RENDER & CALCULATIONS ---
    function updateDashboard() {
        // Load data from LocalStorage
        const visits = localStorage.getItem('loveTotalVisits') || '0';
        let responses = [];
        
        try {
            const stored = localStorage.getItem('loveResponses');
            if (stored) {
                responses = JSON.parse(stored);
            }
        } catch (e) {
            console.error("Failed to load responses from storage", e);
        }

        // 1. Render Stats Counters
        statTotalVisits.innerText = visits;
        
        const loveYesCount = responses.filter(r => r.loveAnswer === 'yes').length;
        statLoveYes.innerText = loveYesCount.toString();
        
        const marriageYesCount = responses.filter(r => r.marriageAnswer === 'yes').length;
        statMarriageYes.innerText = marriageYesCount.toString();
        
        const totalNoAttempts = responses.reduce((acc, curr) => {
            return acc + (curr.loveNoAttempts || 0) + (curr.marriageNoAttempts || 0);
        }, 0);
        statNoAttempts.innerText = totalNoAttempts.toString();

        // 2. Render Table View (Desktop)
        responsesTableBody.innerHTML = '';
        if (responses.length === 0) {
            responsesTableBody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align: center; color: var(--text-muted); padding: 30px;">
                        No response data found. Try loading demo data below!
                    </td>
                </tr>
            `;
        } else {
            // Sort by timestamp descending
            responses.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            
            responses.forEach((resp, index) => {
                const tr = document.createElement('tr');
                
                const loveBadge = resp.loveAnswer === 'yes' ? 
                    `<span class="badge badge-yes">YES ❤️</span>` : 
                    `<span class="badge badge-na">Not answered</span>`;
                    
                const marriageBadge = resp.marriageAnswer === 'yes' ? 
                    `<span class="badge badge-yes">YES 💍</span>` : 
                    `<span class="badge badge-na">Not answered</span>`;
                
                const dateStr = formatDate(resp.timestamp);

                tr.innerHTML = `
                    <td>${responses.length - index}</td>
                    <td>${loveBadge}</td>
                    <td>${marriageBadge}</td>
                    <td>${resp.loveNoAttempts || 0}</td>
                    <td>${resp.marriageNoAttempts || 0}</td>
                    <td>${escapeHTML(resp.device || 'Desktop')}</td>
                    <td>${escapeHTML(resp.browser || 'Unknown')}</td>
                    <td>${dateStr}</td>
                `;
                responsesTableBody.appendChild(tr);
            });
        }

        // 3. Render Cards View (Mobile)
        responsesMobileCards.innerHTML = '';
        if (responses.length === 0) {
            responsesMobileCards.innerHTML = `
                <div style="text-align: center; color: var(--text-muted); padding: 30px;">
                    No response data found.
                </div>
            `;
        } else {
            responses.forEach((resp, index) => {
                const card = document.createElement('div');
                card.className = 'mobile-card';
                
                const loveBadge = resp.loveAnswer === 'yes' ? 
                    `<span class="badge badge-yes">YES ❤️</span>` : 
                    `<span class="badge badge-na">Not answered</span>`;
                    
                const marriageBadge = resp.marriageAnswer === 'yes' ? 
                    `<span class="badge badge-yes">YES 💍</span>` : 
                    `<span class="badge badge-na">Not answered</span>`;
                
                const totalNo = (resp.loveNoAttempts || 0) + (resp.marriageNoAttempts || 0);
                const dateStr = formatDate(resp.timestamp);

                card.innerHTML = `
                    <div class="mobile-card-header">Response #${responses.length - index}</div>
                    <div class="mobile-card-row">
                        <span class="mobile-card-label">Love Tharun</span>
                        <span>${loveBadge}</span>
                    </div>
                    <div class="mobile-card-row">
                        <span class="mobile-card-label">Marry Tharun</span>
                        <span>${marriageBadge}</span>
                    </div>
                    <div class="mobile-card-row">
                        <span class="mobile-card-label">No Attempts</span>
                        <span>${totalNo} (${resp.loveNoAttempts || 0}L / ${resp.marriageNoAttempts || 0}M)</span>
                    </div>
                    <div class="mobile-card-row">
                        <span class="mobile-card-label">Device</span>
                        <span>${escapeHTML(resp.device || 'Desktop')} (${escapeHTML(resp.browser || 'Unknown')})</span>
                    </div>
                    <div class="mobile-card-row">
                        <span class="mobile-card-label">Date & Time</span>
                        <span>${dateStr}</span>
                    </div>
                `;
                responsesMobileCards.appendChild(card);
            });
        }
    }

    // --- 4. EXPORT TO CSV ---
    function exportCSV() {
        let responses = [];
        try {
            const stored = localStorage.getItem('loveResponses');
            if (stored) {
                responses = JSON.parse(stored);
            }
        } catch (e) {
            console.error("Failed to fetch for CSV export", e);
        }

        if (responses.length === 0) {
            alert("No data available to export.");
            return;
        }

        // CSV Header
        let csvContent = "ID,Love Question,Marriage Question,Love No Attempts,Marriage No Attempts,Device,Browser,Screen Width,Screen Height,Date,Time\n";
        
        // Loop and add rows
        responses.forEach(r => {
            const dObj = new Date(r.timestamp);
            const date = dObj.toISOString().split('T')[0];
            const time = dObj.toTimeString().split(' ')[0];
            
            const row = [
                `"${r.id}"`,
                `"${r.loveAnswer || 'Not answered'}"`,
                `"${r.marriageAnswer || 'Not answered'}"`,
                r.loveNoAttempts || 0,
                r.marriageNoAttempts || 0,
                `"${r.device || 'Desktop'}"`,
                `"${r.browser || 'Unknown'}"`,
                r.screenWidth || 0,
                r.screenHeight || 0,
                `"${date}"`,
                `"${time}"`
            ].join(",");
            csvContent += row + "\n";
        });

        // Trigger file download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", "love-responses.csv");
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // --- 5. MODAL & DATA RESET MECHANISMS ---
    function showClearModal() {
        confirmModal.classList.add('active');
    }

    function hideClearModal() {
        confirmModal.classList.remove('active');
    }

    function clearAllData() {
        localStorage.removeItem('loveResponses');
        localStorage.removeItem('loveTotalVisits');
        
        hideClearModal();
        updateDashboard();
    }

    // --- 6. UTILITY FUNCTIONS ---
    function formatDate(isoString) {
        if (!isoString) return 'N/A';
        const date = new Date(isoString);
        if (isNaN(date.getTime())) return 'N/A';
        
        // Format: 18 Aug 2026, 12:45 PM
        const day = date.getDate();
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const month = months[date.getMonth()];
        const year = date.getFullYear();
        
        let hours = date.getHours();
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        
        return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
    }

    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // --- 7. DEBUG / DEMO MODE DATA GENERATOR ---
    function loadDemoData() {
        // Sample response logs
        const demoResponses = [
            {
                id: "demo-session-priyanka",
                loveAnswer: "yes",
                marriageAnswer: "yes",
                loveNoAttempts: 3,
                marriageNoAttempts: 2,
                device: "Mobile",
                browser: "Chrome",
                screenWidth: 390,
                screenHeight: 844,
                timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString() // 5 mins ago
            },
            {
                id: "demo-session-2",
                loveAnswer: "yes",
                marriageAnswer: "yes",
                loveNoAttempts: 1,
                marriageNoAttempts: 4,
                device: "Desktop",
                browser: "Safari",
                screenWidth: 1440,
                screenHeight: 900,
                timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() // 2 hours ago
            },
            {
                id: "demo-session-3",
                loveAnswer: "yes",
                marriageAnswer: null,
                loveNoAttempts: 5,
                marriageNoAttempts: 0,
                device: "Tablet",
                browser: "Firefox",
                screenWidth: 820,
                screenHeight: 1180,
                timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString() // 12 hours ago
            },
            {
                id: "demo-session-4",
                loveAnswer: null,
                marriageAnswer: null,
                loveNoAttempts: 2,
                marriageNoAttempts: 0,
                device: "Mobile",
                browser: "Safari",
                screenWidth: 375,
                screenHeight: 667,
                timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1.5).toISOString() // 1.5 days ago
            },
            {
                id: "demo-session-5",
                loveAnswer: "yes",
                marriageAnswer: "yes",
                loveNoAttempts: 0,
                marriageNoAttempts: 0,
                device: "Desktop",
                browser: "Chrome",
                screenWidth: 1920,
                screenHeight: 1080,
                timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString() // 3 days ago
            }
        ];

        // Save demo data to localStorage
        localStorage.setItem('loveResponses', JSON.stringify(demoResponses));
        
        // Set total visits
        localStorage.setItem('loveTotalVisits', "27");

        alert("Demo responses loaded! Press OK to refresh the dashboard.");
        
        // Refresh values immediately if authenticated
        updateDashboard();
    }
});
