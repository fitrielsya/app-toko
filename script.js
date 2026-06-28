// Global state for inventory data
let inventoryData = [];
const tableBody = document.getElementById('tableBody');
const itemForm = document.getElementById('itemForm');
const searchInput = document.getElementById('searchInput');

// Pagination Variables
let currentPage = 1;
const itemsPerPage = 5;

// Edit State
let editingItemId = null;

// Format Currency
function formatRupiah(number) {
    return `Rp ${number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

// Fetch Data from API
async function loadData() {
    try {
        const response = await fetch('api.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'read' })
        });
        
        const rawText = await response.text();
        
        try {
            const result = JSON.parse(rawText);
            if (result.status === 'success') {
                inventoryData = result.data;
                // Re-apply search filter if any
                const term = searchInput ? searchInput.value.toLowerCase() : '';
                if (term) {
                    const filtered = inventoryData.filter(item => item.name.toLowerCase().includes(term));
                    renderTable(filtered);
                } else {
                    renderTable();
                }
            } else {
                alert("Gagal memuat data: " + result.message);
                renderTable(); // Tetap render meski gagal agar tulisan "Tidak ada data" muncul
            }
        } catch (e) {
            console.error("Gagal membaca respons JSON. Respons asli:", rawText);
            if (rawText.includes("Gagal") || rawText.includes("SQL")) {
                alert("PESAN DARI DATABASE:\n" + rawText + "\n\nPastikan MySQL di Laragon sudah dinyalakan (START).");
            }
            renderTable(); // Tetap render tabel walau kosong
        }
        
    } catch (error) {
        console.error("Error loading data:", error);
        alert("Gagal terhubung ke server/database. Pastikan MySQL menyala.");
        renderTable();
    }
}

// Render Table
function renderTable(data = inventoryData) {
    if (!tableBody) return; // Not on dashboard page
    
    tableBody.innerHTML = '';
    
    if (data.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" style="padding: 3rem; color: var(--text-muted);">Tidak ada produk ditemukan.</td></tr>`;
        updatePaginationUI(0);
        return;
    }

    // Pagination logic
    const totalPages = Math.ceil(data.length / itemsPerPage);
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedData = data.slice(startIndex, endIndex);

    paginatedData.forEach((item, index) => {
        const tr = document.createElement('tr');
        
        // Image Column
        const imageCell = item.image 
            ? `<img src="${item.image}" alt="${item.name}" style="width: 45px; height: 45px; object-fit: cover; border-radius: 8px;">` 
            : `<span class="no-image">No Image</span>`;

        tr.innerHTML = `
            <td>${startIndex + index + 1}</td>
            <td>${imageCell}</td>
            <td class="item-name">${item.name}</td>
            <td class="item-price">${formatRupiah(item.price)}</td>
            <td>
                <div class="actions">
                    <button type="button" class="btn-edit" onclick="editItem(${item.id})">Edit</button>
                    <button type="button" class="btn-delete" onclick="deleteItem(${item.id})">Hapus</button>
                </div>
            </td>
        `;
        tableBody.appendChild(tr);
    });

    updatePaginationUI(totalPages);
}

function updatePaginationUI(totalPages) {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const pageInfo = document.getElementById('pageInfo');

    if (!prevBtn || !nextBtn || !pageInfo) return;

    if (totalPages <= 1) {
        prevBtn.style.display = 'none';
        nextBtn.style.display = 'none';
        pageInfo.style.display = 'none';
    } else {
        prevBtn.style.display = 'block';
        nextBtn.style.display = 'block';
        pageInfo.style.display = 'block';
        
        pageInfo.textContent = `Halaman ${currentPage} dari ${totalPages}`;
        
        prevBtn.disabled = currentPage === 1;
        nextBtn.disabled = currentPage === totalPages;
    }
}

window.changePage = function(delta) {
    currentPage += delta;
    const term = searchInput ? searchInput.value.toLowerCase() : '';
    const filtered = inventoryData.filter(item => item.name.toLowerCase().includes(term));
    renderTable(filtered);
}

// Handle Form Submit
if (itemForm) {
    itemForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const name = document.getElementById('namaBarang').value;
        const price = parseInt(document.getElementById('hargaBarang').value);
        const fileInput = document.getElementById('gambarBarang');
        const submitBtn = itemForm.querySelector('.btn-save');
        
        // Disable button while processing
        if (submitBtn) submitBtn.disabled = true;
        
        const processSubmit = async (imageUrl) => {
            try {
                if (editingItemId !== null) {
                    // Update existing item via API
                    await fetch('api.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            action: 'update',
                            id: editingItemId,
                            name: name,
                            price: price,
                            image: imageUrl 
                        })
                    });
                    
                    editingItemId = null; // Reset state
                    if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
                } else {
                    // Add new item via API
                    await fetch('api.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            action: 'create',
                            name: name,
                            price: price,
                            image: imageUrl 
                        })
                    });
                    
                    // Force go to last page eventually after load
                    currentPage = 9999; 
                }
                
                itemForm.reset();
                document.getElementById('gambarBarang').value = ""; // clear file input explicitly
                
                // Reload data from server
                await loadData();
            } catch (error) {
                console.error("Error saving data:", error);
                alert("Gagal menyimpan data.");
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        };

        if (fileInput && fileInput.files && fileInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(event) {
                processSubmit(event.target.result);
            };
            reader.readAsDataURL(fileInput.files[0]);
        } else {
            processSubmit(null);
        }
    });
}

// Delete Item
window.deleteItem = async function(id) {
    if(confirm("Apakah Anda yakin ingin menghapus barang ini?")) {
        try {
            await fetch('api.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete', id: id })
            });
            
            // Jika item yang sedang diedit dihapus, batalkan mode edit
            if (editingItemId == id) {
                editingItemId = null;
                const submitBtn = itemForm.querySelector('.btn-save');
                if(submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
                itemForm.reset();
            }
            
            await loadData();
        } catch (error) {
            console.error("Error deleting data:", error);
            alert("Gagal menghapus data.");
        }
    }
}

// Edit Item
window.editItem = function(id) {
    const item = inventoryData.find(i => i.id == id);
    if(item) {
        document.getElementById('namaBarang').value = item.name;
        document.getElementById('hargaBarang').value = item.price;
        editingItemId = id; // Set state to edit mode
        
        // Change button text to indicate update
        const submitBtn = itemForm.querySelector('.btn-save');
        if(submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Update';
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Search functionality
if (searchInput) {
    searchInput.addEventListener('input', function(e) {
        currentPage = 1;
        const term = e.target.value.toLowerCase();
        const filtered = inventoryData.filter(item => item.name.toLowerCase().includes(term));
        renderTable(filtered);
    });
}

// Initial Data Load
if (tableBody) {
    loadData();
}
