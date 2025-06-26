const { ipcRenderer } = require('electron');

// Global değişkenler
let products = [];
let settings = {};
let productCounter = 1;

// Birim seçenekleri
const unitOptions = ['Adet', 'Koli', 'Paket', 'Rulo', 'M²'];

// DOM elementleri
const settingsBtn = document.getElementById('settingsBtn');
const customerNameInput = document.getElementById('customerName');
const productsList = document.getElementById('productsList');
const addProductBtn = document.getElementById('addProductBtn');
const generatePdfBtn = document.getElementById('generatePdfBtn');
const clearFormBtn = document.getElementById('clearFormBtn');
const grandTotalSpan = document.getElementById('grandTotal');

// Event listeners
document.addEventListener('DOMContentLoaded', initializeApp);
settingsBtn.addEventListener('click', openSettings);
addProductBtn.addEventListener('click', addProduct);
generatePdfBtn.addEventListener('click', generatePDF);
clearFormBtn.addEventListener('click', clearForm);

// IPC ile ayarlar güncellendiğinde ana ekranı güncelle
ipcRenderer.on('settings-updated', () => {
    loadSettings();
    updateTotals();
});

async function initializeApp() {
    await loadSettings();
    addProduct(); // İlk ürün satırını ekle
    updateTotals();
}

async function loadSettings() {
    try {
        const result = await ipcRenderer.invoke('load-settings');
        if (result.success) {
            settings = result.settings;
            // settings.logoPath her zaman userData/logo.png olacak
        }
    } catch (error) {
        console.error('Ayarlar yüklenirken hata:', error);
    }
}

function openSettings() {
    ipcRenderer.invoke('open-settings');
}

function addProduct() {
    const product = {
        id: productCounter++,
        name: '',
        unit: 'Adet',
        quantity: 1,
        unitPrice: 0,
        total: 0
    };
    
    products.push(product);
    renderProducts();
    updateTotals();
}

function removeProduct(id) {
    products = products.filter(p => p.id !== id);
    renderProducts();
    updateTotals();
}

function renderProducts() {
    productsList.innerHTML = '';
    
    products.forEach((product, index) => {
        const productElement = document.createElement('div');
        productElement.className = 'product-item';
        
        // Birim seçenekleri için dropdown HTML'i oluştur
        const unitOptionsHTML = unitOptions.map(unit => 
            `<option value="${unit}" ${product.unit === unit ? 'selected' : ''}>${unit}</option>`
        ).join('');
        
        productElement.innerHTML = `
            <div>${index + 1}</div>
            <input type="text" 
                   value="${product.name}" 
                   placeholder="Ürün adı"
                   onchange="updateProduct(${product.id}, 'name', this.value)">
            <select onchange="updateProduct(${product.id}, 'unit', this.value)">
                ${unitOptionsHTML}
            </select>
            <input type="number" 
                   value="${product.quantity}" 
                   min="1" 
                   step="1"
                   onchange="updateProduct(${product.id}, 'quantity', parseFloat(this.value))">
            <input type="number" 
                   value="${product.unitPrice}" 
                   min="0" 
                   step="0.01"
                   onchange="updateProduct(${product.id}, 'unitPrice', parseFloat(this.value))">
            <div class="product-total">${formatCurrency(product.total)}</div>
            <button class="remove-product" onclick="removeProduct(${product.id})">🗑️</button>
        `;
        
        productsList.appendChild(productElement);
    });
}

function updateProduct(id, field, value) {
    const product = products.find(p => p.id === id);
    if (product) {
        product[field] = value || 0;
        
        // Toplam hesapla
        if (field === 'quantity' || field === 'unitPrice') {
            product.total = product.quantity * product.unitPrice;
        }
        
        renderProducts();
        updateTotals();
    }
}

function updateTotals() {
    const grandTotal = products.reduce((sum, product) => sum + product.total, 0);
    grandTotalSpan.textContent = formatCurrency(grandTotal);
}

function formatCurrency(amount) {
    const currency = settings.currency || '₺';
    return new Intl.NumberFormat('tr-TR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount) + ' ' + currency;
}

function clearForm() {
    if (confirm('Formu temizlemek istediğinizden emin misiniz?')) {
        customerNameInput.value = '';
        products = [];
        productCounter = 1;
        addProduct();
        updateTotals();
    }
}

async function generatePDF() {
    if (!customerNameInput.value.trim()) {
        alert('Lütfen müşteri firma adını giriniz!');
        return;
    }
    
    if (products.length === 0 || products.every(p => !p.name.trim())) {
        alert('Lütfen en az bir ürün ekleyiniz!');
        return;
    }
    
    try {
        // En güncel ayarları oku
        const result = await ipcRenderer.invoke('load-settings');
        if (result.success) {
            settings = result.settings;
        }

        const quoteData = {
            customerName: customerNameInput.value.trim(),
            products: products.filter(p => p.name.trim()),
            settings: settings,
            date: new Date().toLocaleDateString('tr-TR'),
            validityDate: new Date(Date.now() + (settings.validityDays || 30) * 24 * 60 * 60 * 1000).toLocaleDateString('tr-TR')
        };
        
        const pdfPath = await ipcRenderer.invoke('save-pdf', { customerName: customerNameInput.value.trim() });
        if (pdfPath) {
            const result = await ipcRenderer.invoke('generate-pdf', quoteData, pdfPath);
            if (result.success) {
                alert('PDF başarıyla oluşturuldu!');
            } else {
                alert('PDF oluşturulurken hata: ' + result.error);
            }
        }
    } catch (error) {
        console.error('PDF oluşturulurken hata:', error);
        alert('PDF oluşturulurken bir hata oluştu!');
    }
}

// Global fonksiyonları window objesine ekle
window.updateProduct = updateProduct;
window.removeProduct = removeProduct; 