let inventoryData = [];

const tableBody = document.getElementById('tableBody');
const itemForm = document.getElementById('itemForm');
const searchInput = document.getElementById('searchInput');

const chartCanvas = document.getElementById('inventoryChart');
const chartTypeSelect = document.getElementById('chartType');

let inventoryChart = null;
let statisticLabels = [];
let statisticValues = [];

let currentPage = 1;
const itemsPerPage = 5;

let editingItemId = null;

const chartColors = [
    'rgba(45, 212, 191, 0.85)',
    'rgba(96, 165, 250, 0.85)',
    'rgba(251, 191, 36, 0.85)',
    'rgba(244, 114, 182, 0.85)',
    'rgba(167, 139, 250, 0.85)',
    'rgba(52, 211, 153, 0.85)',
    'rgba(248, 113, 113, 0.85)',
    'rgba(129, 140, 248, 0.85)',
    'rgba(250, 204, 21, 0.85)',
    'rgba(56, 189, 248, 0.85)'
];

const chartBorderColors = [
    'rgba(45, 212, 191, 1)',
    'rgba(96, 165, 250, 1)',
    'rgba(251, 191, 36, 1)',
    'rgba(244, 114, 182, 1)',
    'rgba(167, 139, 250, 1)',
    'rgba(52, 211, 153, 1)',
    'rgba(248, 113, 113, 1)',
    'rgba(129, 140, 248, 1)',
    'rgba(250, 204, 21, 1)',
    'rgba(56, 189, 248, 1)'
];

function formatRupiah(number) {
    number = Number(number) || 0;
    return `Rp ${number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

function getChartStatusElement() {
    if (!chartCanvas) return null;

    let statusElement = document.getElementById('chartStatus');

    if (!statusElement) {
        statusElement = document.createElement('div');
        statusElement.id = 'chartStatus';
        statusElement.style.position = 'absolute';
        statusElement.style.inset = '0';
        statusElement.style.display = 'flex';
        statusElement.style.alignItems = 'center';
        statusElement.style.justifyContent = 'center';
        statusElement.style.textAlign = 'center';
        statusElement.style.padding = '1rem';
        statusElement.style.color = '#94a3b8';
        statusElement.style.fontSize = '0.95rem';
        statusElement.style.fontWeight = '600';
        statusElement.style.pointerEvents = 'none';

        if (chartCanvas.parentElement) {
            chartCanvas.parentElement.style.position = 'relative';
            chartCanvas.parentElement.appendChild(statusElement);
        }
    }

    return statusElement;
}

function showChartStatus(message, isError = false) {
    const statusElement = getChartStatusElement();

    if (!statusElement) return;

    statusElement.textContent = message;
    statusElement.style.display = 'flex';
    statusElement.style.color = isError ? '#fb7185' : '#94a3b8';

    if (chartCanvas) {
        chartCanvas.style.opacity = '0.25';
    }
}

function hideChartStatus() {
    const statusElement = getChartStatusElement();

    if (statusElement) {
        statusElement.style.display = 'none';
    }

    if (chartCanvas) {
        chartCanvas.style.opacity = '1';
    }
}

function getRepeatedColors(total, colors) {
    const result = [];

    for (let i = 0; i < total; i++) {
        result.push(colors[i % colors.length]);
    }

    return result;
}

async function loadStatistics() {
    if (!chartCanvas) return;

    showChartStatus('Memuat statistik barang...');

    if (typeof Chart === 'undefined') {
        showChartStatus('Chart.js belum terbaca. Pastikan koneksi internet aktif karena Chart.js memakai CDN.', true);
        return;
    }

    try {
        const response = await fetch('statistik.php?time=' + Date.now(), {
            method: 'GET',
            credentials: 'same-origin',
            cache: 'no-store'
        });

        const rawText = await response.text();

        let result;

        try {
            result = JSON.parse(rawText);
        } catch (jsonError) {
            console.error('Respons statistik.php bukan JSON:', rawText);
            showChartStatus('statistik.php tidak mengembalikan JSON valid. Cek file statistik.php atau koneksi database.', true);
            return;
        }

        if (result.status !== 'success') {
            console.error('Gagal memuat statistik:', result.message);
            showChartStatus('Gagal memuat statistik: ' + result.message, true);
            return;
        }

        statisticLabels = Array.isArray(result.labels) ? result.labels : [];
        statisticValues = Array.isArray(result.values) ? result.values.map(Number) : [];

        if (statisticLabels.length === 0 || statisticValues.length === 0) {
            showChartStatus('Belum ada data barang untuk ditampilkan pada grafik.');
            return;
        }

        hideChartStatus();

        const selectedType = chartTypeSelect ? chartTypeSelect.value : 'bar';
        renderChart(selectedType);

    } catch (error) {
        console.error('Error loading statistics:', error);
        showChartStatus('Gagal mengambil data statistik dari statistik.php.', true);
    }
}

function renderChart(type = 'bar') {
    if (!chartCanvas) return;

    if (typeof Chart === 'undefined') {
        showChartStatus('Chart.js belum terbaca. Pastikan CDN Chart.js aktif.', true);
        return;
    }

    if (statisticLabels.length === 0 || statisticValues.length === 0) {
        showChartStatus('Belum ada data barang untuk ditampilkan pada grafik.');
        return;
    }

    hideChartStatus();

    const ctx = chartCanvas.getContext('2d');

    if (inventoryChart) {
        inventoryChart.destroy();
        inventoryChart = null;
    }

    const totalData = statisticValues.length;
    const backgroundColors = getRepeatedColors(totalData, chartColors);
    const borderColors = getRepeatedColors(totalData, chartBorderColors);

    let datasetConfig = {
        label: 'Nilai Barang (Rp)',
        data: statisticValues,
        backgroundColor: backgroundColors,
        borderColor: borderColors,
        borderWidth: 2
    };

    if (type === 'line') {
        datasetConfig = {
            label: 'Nilai Barang (Rp)',
            data: statisticValues,
            backgroundColor: 'rgba(45, 212, 191, 0.18)',
            borderColor: 'rgba(45, 212, 191, 1)',
            pointBackgroundColor: backgroundColors,
            pointBorderColor: borderColors,
            pointRadius: 5,
            pointHoverRadius: 7,
            borderWidth: 3,
            tension: 0.35,
            fill: true
        };
    }

    if (type === 'bar') {
        datasetConfig = {
            label: 'Nilai Barang (Rp)',
            data: statisticValues,
            backgroundColor: backgroundColors,
            borderColor: borderColors,
            borderWidth: 2,
            borderRadius: 8
        };
    }

    if (type === 'pie' || type === 'doughnut') {
        datasetConfig = {
            label: 'Nilai Barang (Rp)',
            data: statisticValues,
            backgroundColor: backgroundColors,
            borderColor: '#0d1527',
            borderWidth: 3,
            hoverOffset: 10
        };
    }

    inventoryChart = new Chart(ctx, {
        type: type,
        data: {
            labels: statisticLabels,
            datasets: [datasetConfig]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: type === 'doughnut' ? '55%' : undefined,

            plugins: {
                legend: {
                    display: type === 'pie' || type === 'doughnut',
                    position: 'right',
                    labels: {
                        color: '#e2e8f0',
                        boxWidth: 14,
                        boxHeight: 14,
                        padding: 16,
                        font: {
                            size: 12,
                            weight: '600'
                        }
                    }
                },

                tooltip: {
                    backgroundColor: '#020617',
                    titleColor: '#e2e8f0',
                    bodyColor: '#e2e8f0',
                    borderColor: '#2dd4bf',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            const value = Number(context.raw) || 0;
                            const label = context.label || context.dataset.label || 'Nilai';
                            return `${label}: ${formatRupiah(value)}`;
                        }
                    }
                }
            },

            scales: (type === 'bar' || type === 'line') ? {
                x: {
                    ticks: {
                        color: '#e2e8f0',
                        font: {
                            size: 11,
                            weight: '600'
                        }
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.12)'
                    }
                },

                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#e2e8f0',
                        font: {
                            size: 11,
                            weight: '600'
                        },
                        callback: function(value) {
                            return formatRupiah(value);
                        }
                    },
                    grid: {
                        color: 'rgba(148, 163, 184, 0.12)'
                    }
                }
            } : {}
        }
    });
}

async function loadData() {
    try {
        const response = await fetch('api.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'same-origin',
            body: JSON.stringify({
                action: 'read'
            })
        });

        const rawText = await response.text();

        try {
            const result = JSON.parse(rawText);

            if (result.status === 'success') {
                inventoryData = Array.isArray(result.data) ? result.data : [];

                const term = searchInput ? searchInput.value.toLowerCase() : '';

                if (term) {
                    const filtered = inventoryData.filter(item =>
                        item.name.toLowerCase().includes(term)
                    );
                    renderTable(filtered);
                } else {
                    renderTable();
                }

                await loadStatistics();

            } else {
                alert('Gagal memuat data: ' + result.message);
                renderTable();
                await loadStatistics();
            }

        } catch (e) {
            console.error('Gagal membaca respons JSON. Respons asli:', rawText);

            if (rawText.includes('Gagal') || rawText.includes('SQL') || rawText.includes('Koneksi')) {
                alert(
                    'PESAN DARI DATABASE:\n' +
                    rawText +
                    '\n\nPastikan MySQL di Laragon/XAMPP sudah dinyalakan.'
                );
            }

            renderTable();
            await loadStatistics();
        }

    } catch (error) {
        console.error('Error loading data:', error);
        alert('Gagal terhubung ke server/database. Pastikan MySQL menyala.');
        renderTable();
        await loadStatistics();
    }
}

function renderTable(data = inventoryData) {
    if (!tableBody) return;

    tableBody.innerHTML = '';

    if (data.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" style="padding: 3rem; color: var(--text-muted);">
                    Tidak ada produk ditemukan.
                </td>
            </tr>
        `;
        updatePaginationUI(0);
        return;
    }

    const totalPages = Math.ceil(data.length / itemsPerPage);

    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedData = data.slice(startIndex, endIndex);

    paginatedData.forEach((item, index) => {
        const tr = document.createElement('tr');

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
                    <button type="button" class="btn-edit" onclick="editItem(${item.id})">
                        Edit
                    </button>
                    <button type="button" class="btn-delete" onclick="deleteItem(${item.id})">
                        Hapus
                    </button>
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

    const filtered = inventoryData.filter(item =>
        item.name.toLowerCase().includes(term)
    );

    renderTable(filtered);
};

if (itemForm) {
    itemForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const name = document.getElementById('namaBarang').value.trim();
        const price = parseInt(document.getElementById('hargaBarang').value);
        const fileInput = document.getElementById('gambarBarang');
        const submitBtn = itemForm.querySelector('.btn-save');

        if (!name) {
            alert('Nama barang tidak boleh kosong.');
            return;
        }

        if (!price || price <= 0) {
            alert('Harga barang harus lebih dari 0.');
            return;
        }

        if (submitBtn) submitBtn.disabled = true;

        const processSubmit = async (imageUrl) => {
            try {
                if (editingItemId !== null) {
                    await fetch('api.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        credentials: 'same-origin',
                        body: JSON.stringify({
                            action: 'update',
                            id: editingItemId,
                            name: name,
                            price: price,
                            image: imageUrl
                        })
                    });

                    editingItemId = null;

                    if (submitBtn) {
                        submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
                    }

                } else {
                    await fetch('api.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        credentials: 'same-origin',
                        body: JSON.stringify({
                            action: 'create',
                            name: name,
                            price: price,
                            image: imageUrl
                        })
                    });

                    currentPage = 9999;
                }

                itemForm.reset();

                if (fileInput) {
                    fileInput.value = '';
                }

                await loadData();

            } catch (error) {
                console.error('Error saving data:', error);
                alert('Gagal menyimpan data.');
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

window.deleteItem = async function(id) {
    if (confirm('Apakah Anda yakin ingin menghapus barang ini?')) {
        try {
            await fetch('api.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    action: 'delete',
                    id: id
                })
            });

            if (editingItemId == id) {
                editingItemId = null;

                const submitBtn = itemForm ? itemForm.querySelector('.btn-save') : null;

                if (submitBtn) {
                    submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Simpan';
                }

                if (itemForm) {
                    itemForm.reset();
                }
            }

            await loadData();

        } catch (error) {
            console.error('Error deleting data:', error);
            alert('Gagal menghapus data.');
        }
    }
};

window.editItem = function(id) {
    const item = inventoryData.find(i => i.id == id);

    if (item && itemForm) {
        document.getElementById('namaBarang').value = item.name;
        document.getElementById('hargaBarang').value = item.price;

        editingItemId = id;

        const submitBtn = itemForm.querySelector('.btn-save');

        if (submitBtn) {
            submitBtn.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Update';
        }

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
};

if (searchInput) {
    searchInput.addEventListener('input', function(e) {
        currentPage = 1;

        const term = e.target.value.toLowerCase();

        const filtered = inventoryData.filter(item =>
            item.name.toLowerCase().includes(term)
        );

        renderTable(filtered);
    });
}

if (chartTypeSelect) {
    chartTypeSelect.addEventListener('change', function(e) {
        renderChart(e.target.value);
    });
}

if (tableBody) {
    loadData();
} else if (chartCanvas) {
    loadStatistics();
}