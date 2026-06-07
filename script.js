const LOGIN_USER = "admin";
const LOGIN_PASS = "admin123";

let currentTab = "tab-barang"; 
let editModeId = null;

// Menggunakan basis data lokal ter-update v6
let dbInventory = JSON.parse(localStorage.getItem('db_kernaden17_v6')) || {
    "tab-barang": [],
    "tab-rusak": [],
    "tab-perbaikan": []
};

// DOM Elemen Pokok Auth
const loginPage = document.getElementById('login-page');
const mainApp = document.getElementById('main-app');
const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');

// DOM Drawer Mobile & Toggle Garis 3
const sidebarToggle = document.getElementById('sidebar-toggle');
const sidebarMobile = document.getElementById('sidebar-mobile');
const sidebarClose = document.getElementById('sidebar-close');
const drawerOverlay = document.getElementById('drawer-overlay');

const navLinksDesktop = document.querySelectorAll('.navbar-menu-desktop .nav-link');
const navLinksDrawer = document.querySelectorAll('.drawer-link');

const pageTitle = document.getElementById('page-title');
const tableBody = document.getElementById('data-table-body');

// DOM Kontrol & Form Box
const normalControls = document.getElementById('normal-controls');
const btnToggleForm = document.getElementById('btn-toggle-form');
const formContainerBox = document.getElementById('form-container-box');
const searchInput = document.getElementById('search-input');

// DOM Filter Report
const reportFilterCard = document.getElementById('report-filter-card');
const filterStartDate = document.getElementById('filter-start-date');
const filterEndDate = document.getElementById('filter-end-date');
const filterCategory = document.getElementById('filter-category');
const btnFilterProcess = document.getElementById('btn-filter-process');

// DOM Download Button & Kop Preview
const downloadActionsRow = document.getElementById('download-actions-row');
const documentHeaderPreview = document.getElementById('document-header-preview');
const dynamicTablesOutput = document.getElementById('dynamic-tables-output');
const docPeriod = document.getElementById('doc-period');
const docDateGenerated = document.getElementById('doc-date-generated');

// DOM Input Form per Menu
const formMasterBarang = document.getElementById('form-master-barang');
const formBarangRusak = document.getElementById('form-barang-rusak');
const formBarangPerbaikan = document.getElementById('form-barang-perbaikan');
const brSelect = document.getElementById('br-select');
const bpSelect = document.getElementById('bp-select');

const btnSubmitGlobal = document.getElementById('btn-submit-global');
const btnCancelGlobal = document.getElementById('btn-cancel-global');

// Set default input tanggal ke hari ini
const todayStr = new Date().toISOString().split('T')[0];
filterStartDate.value = todayStr;
filterEndDate.value = todayStr;

// 1. MANAGEMENT AUTH SYSTEM
function checkAuthStatus() {
    if (localStorage.getItem('login_session') === 'true') {
        loginPage.classList.add('hidden');
        mainApp.classList.remove('hidden');
        closeFormContainer();
        updateDropdownOptions();
        renderTable();
    } else {
        loginPage.classList.remove('hidden');
        mainApp.classList.add('hidden');
    }
}

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (usernameInput.value === LOGIN_USER && passwordInput.value === LOGIN_PASS) {
        localStorage.setItem('login_session', 'true');
        usernameInput.value = ''; passwordInput.value = '';
        checkAuthStatus();
    } else {
        alert('Username atau Password keliru!');
    }
});

function triggerLogout() {
    if(confirm('Keluar dari aplikasi sistem rekap data?')) {
        localStorage.removeItem('login_session');
        checkAuthStatus();
    }
}
document.getElementById('btn-logout-top').addEventListener('click', triggerLogout);
document.getElementById('btn-logout-drawer').addEventListener('click', triggerLogout);

// 2. LOGIK HAMBURGER MENU / DRAWER GARIS 3
sidebarToggle.addEventListener('click', () => {
    sidebarMobile.classList.add('open');
    drawerOverlay.classList.remove('hidden');
});

function closeDrawer() {
    sidebarMobile.classList.remove('open');
    drawerOverlay.classList.add('hidden');
}
sidebarClose.addEventListener('click', closeDrawer);
drawerOverlay.addEventListener('click', closeDrawer);

// 3. NAVIGASI MENU (DESKTOP & MOBILE SIDEBAR)
function handleTabSwitch(targetTab, cleanName) {
    currentTab = targetTab;
    pageTitle.innerText = cleanName;
    searchInput.value = ""; 
    closeFormContainer();
    closeDrawer();

    // Sync active style desktop
    navLinksDesktop.forEach(l => {
        l.classList.remove('active');
        if(l.getAttribute('data-target') === targetTab) l.classList.add('active');
    });

    // Sync active style mobile drawer
    navLinksDrawer.forEach(l => {
        l.classList.remove('active');
        if(l.getAttribute('data-target') === targetTab) l.classList.add('active');
    });

    if (currentTab === "tab-cetak") {
        normalControls.classList.add('hidden');
        formContainerBox.classList.add('hidden');
        reportFilterCard.classList.remove('hidden');
        downloadActionsRow.classList.remove('hidden');
        documentHeaderPreview.classList.remove('hidden');
        processReportRendering(); 
    } else {
        normalControls.classList.remove('hidden');
        reportFilterCard.classList.add('hidden');
        downloadActionsRow.classList.add('hidden');
        documentHeaderPreview.classList.add('hidden');
        switchFormFields();
        renderTable();
    }
}

navLinksDesktop.forEach(link => {
    link.addEventListener('click', (e) => {
        handleTabSwitch(e.target.getAttribute('data-target'), e.target.innerText);
    });
});

navLinksDrawer.forEach(link => {
    link.addEventListener('click', (e) => {
        handleTabSwitch(e.target.getAttribute('data-target'), e.target.innerText);
    });
});

function switchFormFields() {
    formMasterBarang.classList.add('hidden');
    formBarangRusak.classList.add('hidden');
    formBarangPerbaikan.classList.add('hidden');
    updateDropdownOptions();
    
    // Menghilangkan paksa style grid inline yang tersisa sebelumnya
    formMasterBarang.style.display = "";
    formBarangRusak.style.display = "";
    formBarangPerbaikan.style.display = "";

    if (currentTab === "tab-barang") {
        formMasterBarang.classList.remove('hidden');
    }
    if (currentTab === "tab-rusak") {
        formBarangRusak.classList.remove('hidden');
    }
    if (currentTab === "tab-perbaikan") {
        formBarangPerbaikan.classList.remove('hidden');
    }
}

// 4. CRUD VALUE ENGINE
function openFormContainer() {
    formContainerBox.classList.remove('hidden');
    if (currentTab === "tab-barang") btnToggleForm.innerText = "- Tutup Form Master";
    if (currentTab === "tab-rusak") btnToggleForm.innerText = "- Tutup Form Rusak";
    if (currentTab === "tab-perbaikan") btnToggleForm.innerText = "- Tutup Form Perbaikan";
}

function closeFormContainer() {
    formContainerBox.classList.add('hidden');
    resetFormValues();
    if (currentTab === "tab-barang") btnToggleForm.innerText = "+ Tambah Master Barang Baru";
    if (currentTab === "tab-rusak") btnToggleForm.innerText = "+ Input Barang Rusak";
    if (currentTab === "tab-perbaikan") btnToggleForm.innerText = "+ Input Barang Perbaikan";
}

btnToggleForm.addEventListener('click', () => {
    if (formContainerBox.classList.contains('hidden')) { openFormContainer(); } 
    else { closeFormContainer(); }
});

function updateDropdownOptions() {
    let masterOptions = `<option value="">-- Pilih Barang --</option>`;
    dbInventory["tab-barang"].forEach(b => {
        masterOptions += `<option value="${b.v3}">${b.v2} - ${b.v3}</option>`;
    });
    brSelect.innerHTML = masterOptions;
    bpSelect.innerHTML = masterOptions;
}

function getFormValues() {
    if (currentTab === "tab-barang") {
        return { 
            v1: document.getElementById('mb-date').value, 
            v2: document.getElementById('mb-code').value, 
            v3: document.getElementById('mb-name').value, 
            v4: document.getElementById('mb-unit').value,
            v5: document.getElementById('mb-location').value 
        };
    } else if (currentTab === "tab-rusak") {
        return { 
            v1: document.getElementById('br-date').value, 
            v2: document.getElementById('br-qty').value, 
            v3: document.getElementById('br-select').value, 
            v4: document.getElementById('br-info').value,
            v5: document.getElementById('br-location').value 
        };
    } else if (currentTab === "tab-perbaikan") {
        return { 
            v1: document.getElementById('bp-date').value, 
            v2: document.getElementById('bp-qty').value, 
            v3: document.getElementById('bp-select').value, 
            v4: document.getElementById('bp-info').value,
            v5: document.getElementById('bp-location').value,
            status: document.getElementById('bp-status').value 
        };
    }
}

function setFormValues(item) {
    if (currentTab === "tab-barang") {
        document.getElementById('mb-date').value = item.v1; 
        document.getElementById('mb-code').value = item.v2; 
        document.getElementById('mb-name').value = item.v3; 
        document.getElementById('mb-unit').value = item.v4;
        document.getElementById('mb-location').value = item.v5 || "";
    } else if (currentTab === "tab-rusak") {
        document.getElementById('br-date').value = item.v1; 
        document.getElementById('br-qty').value = item.v2; 
        document.getElementById('br-select').value = item.v3; 
        document.getElementById('br-info').value = item.v4;
        document.getElementById('br-location').value = item.v5 || "";
    } else if (currentTab === "tab-perbaikan") {
        document.getElementById('bp-date').value = item.v1; 
        document.getElementById('bp-qty').value = item.v2; 
        document.getElementById('bp-select').value = item.v3; 
        document.getElementById('bp-info').value = item.v4;
        document.getElementById('bp-location').value = item.v5 || "";
        document.getElementById('bp-status').value = item.status || "belum";
    }
}

function resetFormValues() {
    editModeId = null;
    formMasterBarang.reset(); formBarangRusak.reset(); formBarangPerbaikan.reset();
    document.getElementById('bp-status').value = "belum";
    btnSubmitGlobal.innerText = "Simpan Data";
}

btnSubmitGlobal.addEventListener('click', () => {
    const vals = getFormValues();
    const activeForm = document.querySelector('.menu-form:not(.hidden)');
    if (!activeForm.checkValidity()) { activeForm.reportValidity(); return; }

    if (editModeId) {
        const index = dbInventory[currentTab].findIndex(item => item.id === editModeId);
        if (index !== -1) dbInventory[currentTab][index] = { id: editModeId, ...vals };
    } else {
        dbInventory[currentTab].push({ id: Date.now().toString(), ...vals });
    }

    localStorage.setItem('db_kernaden17_v6', JSON.stringify(dbInventory));
    closeFormContainer();
    switchFormFields();
    renderTable();
});

// 5. RENDER TABEL & STATUS INTEGRASI CEKLIS
function renderTable(keyword = "") {
    if(currentTab === "tab-cetak") return;
    dynamicTablesOutput.innerHTML = `<table class="data-table"><thead id="table-header-container"></thead><tbody id="data-table-body"></tbody></table>`;
    
    const tHeader = document.getElementById('table-header-container');
    const tBody = document.getElementById('data-table-body');

    if (currentTab === "tab-barang") {
        tHeader.innerHTML = `<tr><th>No</th><th>Tanggal Daftar</th><th>Kode Barang</th><th>Nama Barang</th><th>Satuan</th><th>Lokasi</th><th class="action-column">Aksi</th></tr>`;
    } else if (currentTab === "tab-rusak") {
        tHeader.innerHTML = `<tr><th>No</th><th>Tanggal Temuan</th><th>Jumlah Rusak</th><th>Nama Barang</th><th>Lokasi Karantina</th><th>Kronologi Kerusakan</th><th class="action-column">Aksi</th></tr>`;
    } else if (currentTab === "tab-perbaikan") {
        tHeader.innerHTML = `<tr><th>No</th><th>Tanggal Perbaikan</th><th>Jumlah Qty</th><th>Nama Barang</th><th>Lokasi Workshop</th><th>Keterangan</th><th>Status</th><th class="action-column">Aksi</th></tr>`;
    }

    const filtered = dbInventory[currentTab].filter(item => 
        item.v3.toLowerCase().includes(keyword.toLowerCase()) || 
        (item.v5 && item.v5.toLowerCase().includes(keyword.toLowerCase()))
    );

    if(filtered.length === 0) {
        tBody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:gray; padding:20px;">Tidak ada rekap data.</td></tr>`;
        return;
    }

    filtered.forEach((item, index) => {
        const row = document.createElement('tr');
        
        let statusTd = "";
        let customTd = "";

        if (currentTab === "tab-barang") {
            customTd = `<td>${item.v4}</td><td><span class="font-semibold text-blue-600">${item.v5 || '-'}</span></td>`;
        } else if (currentTab === "tab-rusak") {
            customTd = `<td><span class="font-semibold text-blue-600">${item.v5 || '-'}</span></td><td>${item.v4}</td>`;
        } else if (currentTab === "tab-perbaikan") {
            customTd = `<td><span class="font-semibold text-blue-600">${item.v5 || '-'}</span></td><td>${item.v4}</td>`;
            const isChecked = item.status === "sudah" ? "checked" : "";
            const badgeClass = item.status === "sudah" ? "status-sudah" : "status-belum";
            const badgeText = item.status === "sudah" ? "✅ Sudah Perbaikan" : "❌ Belum Perbaikan";
            
            statusTd = `
                <td>
                    <input type="checkbox" class="checkbox-action" ${isChecked} onclick="toggleStatusPerbaikan('${item.id}', this)">
                    <span class="status-badge ${badgeClass}">${badgeText}</span>
                </td>`;
        }

        row.innerHTML = `
        <td>${index + 1}</td>
        <td>${formatDateIndo(item.v1)}</td>  <td>${item.v2}</td>
        <td>${item.v3}</td>
        ${customTd}
        ${statusTd}
        <td class="action-column">
            <button class="btn-warning" onclick="editItem('${item.id}')">Edit</button>
            <button class="btn-danger-sm" onclick="deleteItem('${item.id}')">Hapus</button>
        </td>
    `;
    tBody.appendChild(row);
});
}

window.toggleStatusPerbaikan = function(id, checkboxEl) {
    const index = dbInventory["tab-perbaikan"].findIndex(item => item.id === id);
    if(index !== -1) {
        dbInventory["tab-perbaikan"][index].status = checkboxEl.checked ? "sudah" : "belum";
        localStorage.setItem('db_kernaden17_v6', JSON.stringify(dbInventory));
        renderTable(searchInput.value);
    }
}

// 6. ENGINE LAPORAN & CETAK
btnFilterProcess.addEventListener('click', processReportRendering);

function formatDateIndo(dateStr) {
    if (!dateStr) return "-";
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
}

function processReportRendering() {
    const start = filterStartDate.value;
    const end = filterEndDate.value;
    const cat = filterCategory.value;

    // --- VALIDASI: Harus memilih tanggal dulu ---
    if (!start || !end) {
        alert("Silakan pilih Tanggal Mulai dan Tanggal Selesai terlebih dahulu!");
        return; // Hentikan proses jika tanggal belum dipilih
    }

    if (start > end) {
        alert("Tanggal Mulai tidak boleh lebih besar dari Tanggal Selesai!");
        return;
    }
    // -------------------------------------------

    // Logika Periode: Jika tanggal sama, tampilkan satu tanggal saja
    if (start === end) {
        docPeriod.innerText = `Periode: ${formatDateIndo(start)}`;
    } else {
        docPeriod.innerText = `Periode: ${formatDateIndo(start)} s/d ${formatDateIndo(end)}`;
    }

    // Tanggal Cetak dengan format 2 digit
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    docDateGenerated.innerText = `Tanggal Cetak: ${day}/${month}/${now.getFullYear()}`;

    dynamicTablesOutput.innerHTML = ""; 
    const targetCategories = (cat === "all") ? ["tab-barang", "tab-rusak", "tab-perbaikan"] : [cat];

    targetCategories.forEach(categoryKey => {
        const dataArr = dbInventory[categoryKey].filter(item => item.v1 >= start && item.v1 <= end);

        let sectionTitle = "";
        let tableHeaderHTML = "";
        if(categoryKey === "tab-barang") {
            sectionTitle = "1. LOG MASTER DATA BARANG";
            tableHeaderHTML = `<tr><th>No</th><th>Tanggal Daftar</th><th>Kode Barang</th><th>Nama Barang</th><th>Satuan</th><th>Lokasi/Rak</th></tr>`;
        } else if(categoryKey === "tab-rusak") { 
            sectionTitle = "2. LOG BARANG RUSAK";
            tableHeaderHTML = `<tr><th>No</th><th>Tanggal Temuan</th><th>Stok Rusak</th><th>Nama Barang</th><th>Lokasi Karantina</th><th>Kronologi Kerusakan</th></tr>`;
        } else if(categoryKey === "tab-perbaikan") {
            sectionTitle = "3. LOG DATA BARANG PERBAIKAN";
            tableHeaderHTML = `<tr><th>No</th><th>Tanggal Perbaikan</th><th>Jumlah Qty</th><th>Nama Barang</th><th>Lokasi Workshop</th><th>Keterangan Tindakan</th><th>Status Pengerjaan</th></tr>`;
        }

        const titleDiv = document.createElement('div');
        titleDiv.className = "report-section-title";
        titleDiv.innerText = sectionTitle;
        dynamicTablesOutput.appendChild(titleDiv);

        const table = document.createElement('table');
        table.className = "data-table";
        
        let rowsHTML = "";
        if(dataArr.length === 0) {
            rowsHTML = `<tr><td colspan="${categoryKey === 'tab-perbaikan' ? 7 : 6}" style="text-align:center; color:gray; padding:12px;">Tidak ada data rekap pada rentang tanggal ini.</td></tr>`;
        } else {
            dataArr.forEach((item, index) => {
                let statusCellText = "";
                let middleTd = "";
                
                if(categoryKey === "tab-barang") {
                    middleTd = `<td>${item.v4}</td><td>${item.v5 || '-'}</td>`;
                } else if(categoryKey === "tab-rusak") {
                    middleTd = `<td>${item.v5 || '-'}</td><td>${item.v4}</td>`;
                } else if(categoryKey === "tab-perbaikan") {
                    middleTd = `<td>${item.v5 || '-'}</td><td>${item.v4}</td>`;
                    statusCellText = `<td>${item.status === 'sudah' ? '✅ Sudah Diperbaiki' : '❌ Belum Diperbaiki'}</td>`;
                }
                
                rowsHTML += `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${formatDateIndo(item.v1)}</td>
                        <td>${item.v2}</td>
                        <td>${item.v3}</td>
                        ${middleTd}
                        ${statusCellText}
                    </tr>
                `;
            });
        }

        table.innerHTML = `<thead>${tableHeaderHTML}</thead><tbody>${rowsHTML}</tbody>`;
        dynamicTablesOutput.appendChild(table);
    });
}

// 7. EXPORT HANDLERS (PDF & EXCEL)

// Fungsi Download PDF (Memicu Print Dialog browser)
document.getElementById('btn-download-pdf').addEventListener('click', () => {
    // Validasi apakah data sudah muncul
    if (dynamicTablesOutput.innerHTML === "") {
        alert("Silakan proses filter terlebih dahulu sebelum mencetak PDF.");
        return;
    }
    window.print(); 
});

// Fungsi Download Excel
document.getElementById('btn-download-excel').addEventListener('click', () => {
    // Validasi apakah data sudah muncul
    if (dynamicTablesOutput.innerHTML === "") {
        alert("Silakan proses filter terlebih dahulu sebelum download Excel.");
        return;
    }

    const start = filterStartDate.value || "Laporan";
    const end = filterEndDate.value || "Gudang";
    const wb = XLSX.utils.book_new();
    const tables = dynamicTablesOutput.querySelectorAll('.data-table');
    const titles = dynamicTablesOutput.querySelectorAll('.report-section-title');
    
    let excelRows = [
        ["Maintenance & Repair Inventory Management System"],
        ["PT. AKMAL JAYA SENTOSA - LOGISTIK & PERGUDANGAN"],
        [docPeriod.innerText],
        [docDateGenerated.innerText],
        [] 
    ];

    titles.forEach((titleEl, idx) => {
        excelRows.push([titleEl.innerText]);
        const ths = tables[idx].querySelectorAll('thead th');
        let headerRow = [];
        ths.forEach(th => headerRow.push(th.innerText));
        excelRows.push(headerRow);

        const trs = tables[idx].querySelectorAll('tbody tr');
        trs.forEach(tr => {
            let rowData = [];
            tr.querySelectorAll('td').forEach(td => rowData.push(td.innerText));
            excelRows.push(rowData);
        });
        excelRows.push([]); 
    });

    const ws = XLSX.utils.aoa_to_sheet(excelRows);
    ws['!cols'] = [{ wch: 6 }, { wch: 18 }, { wch: 15 }, { wch: 25 }, { wch: 25 }, { wch: 28 }, { wch: 20 }];

    XLSX.utils.book_append_sheet(wb, ws, "Rekap Gudang");
    XLSX.writeFile(wb, `Rekap_Storeman_${start}_to_${end}.xlsx`);
});

document.getElementById('btn-download-word').addEventListener('click', () => {
    const start = filterStartDate.value || "Laporan";
    const end = filterEndDate.value || "Gudang";
    const contentHtml = document.getElementById('printable-table-area').innerHTML;
    
    const blobContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>Export Word</title>
        <style>
          body { font-family: 'Times New Roman', serif; }
          .doc-header { text-align: center; margin-bottom: 20px; }
          .report-section-title { font-weight: bold; margin-top: 20px; margin-bottom: 5px; background: #f2f2f2; padding: 5px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
          th, td { border: 1px solid #000; padding: 6px 10px; font-size: 11pt; }
          th { background-color: #f2f2f2; font-weight: bold; }
        </style>
      </head>
      <body>${contentHtml}</body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + blobContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_Storeman_${start}_to_${end}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
});

// CRUD ACTIONS CONTROL
window.editItem = function(id) {
    const item = dbInventory[currentTab].find(i => i.id === id);
    if(item) {
        editModeId = item.id;
        setFormValues(item);
        openFormContainer();
        btnSubmitGlobal.innerText = "Update Data";
        window.scrollTo({top: 0, behavior: 'smooth'});
    }
}

window.deleteItem = function(id) {
    if(confirm("Hapus data rekap terpilih? (Data terkait di Log Rusak/Perbaikan juga akan terhapus jika Anda menghapus Master Barang)")) {
        
        // JIKA TAB YANG SEDANG DIBUKA ADALAH TAB-BARANG
        if (currentTab === "tab-barang") {
            // Temukan barang yang akan dihapus berdasarkan ID
            const itemToDelete = dbInventory["tab-barang"].find(i => i.id === id);
            
            if (itemToDelete) {
                // Ambil kode unik barang (v3 atau v2 sesuai implementasi Anda)
                // Berdasarkan fungsi updateDropdownOptions, barang diidentifikasi melalui v3
                const namaBarang = itemToDelete.v3; 
                
                // Filter hapus data di tab-rusak dan tab-perbaikan yang memiliki nama barang sama
                dbInventory["tab-rusak"] = dbInventory["tab-rusak"].filter(i => i.v3 !== namaBarang);
                dbInventory["tab-perbaikan"] = dbInventory["tab-perbaikan"].filter(i => i.v3 !== namaBarang);
            }
        }

        // Hapus item dari tab saat ini
        dbInventory[currentTab] = dbInventory[currentTab].filter(i => i.id !== id);
        
        // Simpan perubahan ke LocalStorage
        localStorage.setItem('db_kernaden17_v6', JSON.stringify(dbInventory));
        
        // Update tabel dan dropdown
        renderTable(searchInput.value);
        updateDropdownOptions(); 
        
        // Tutup form jika sedang dalam mode edit
        if(editModeId === id) closeFormContainer();
    }
}

btnCancelGlobal.addEventListener('click', closeFormContainer);
searchInput.addEventListener('input', (e) => renderTable(e.target.value));

checkAuthStatus();