const { ipcRenderer } = require('electron');

// DOM elementleri
const companyNameInput = document.getElementById('companyName');
const companyAddressInput = document.getElementById('companyAddress');
const companyPhoneInput = document.getElementById('companyPhone');
const companyEmailInput = document.getElementById('companyEmail');
const companyWebsiteInput = document.getElementById('companyWebsite');
const taxNumberInput = document.getElementById('taxNumber');
const logoPathInput = document.getElementById('logoPath');
const logoPreview = document.getElementById('logoPreview');
const selectLogoBtn = document.getElementById('selectLogoBtn');
const currencySelect = document.getElementById('currency');
const validityDaysInput = document.getElementById('validityDays');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Event listeners
document.addEventListener('DOMContentLoaded', loadSettings);
selectLogoBtn.addEventListener('click', selectLogo);
saveSettingsBtn.addEventListener('click', saveSettings);
cancelBtn.addEventListener('click', closeWindow);

async function loadSettings() {
    try {
        const result = await ipcRenderer.invoke('load-settings');
        if (result.success && result.settings) {
            const settings = result.settings;
            
            // Form alanlarını doldur
            companyNameInput.value = settings.companyName || '';
            companyAddressInput.value = settings.companyAddress || '';
            companyPhoneInput.value = settings.companyPhone || '';
            companyEmailInput.value = settings.companyEmail || '';
            companyWebsiteInput.value = settings.companyWebsite || '';
            taxNumberInput.value = settings.taxNumber || '';
            // Logo yolu her zaman settings.logoPath (userData/logo.png)
            logoPathInput.value = settings.logoPath || '';
            currencySelect.value = settings.currency || '₺';
            validityDaysInput.value = settings.validityDays || 30;
            
            // Logo önizleme
            if (settings.logoPath) {
                logoPreview.src = settings.logoPath;
                logoPreview.style.display = 'block';
            }
        }
    } catch (error) {
        console.error('Ayarlar yüklenirken hata:', error);
    }
}

async function selectLogo() {
    try {
        const logoPath = await ipcRenderer.invoke('select-logo');
        if (logoPath) {
            // Her zaman userData/logo.png dönecek
            logoPathInput.value = logoPath;
            logoPreview.src = logoPath;
            logoPreview.style.display = 'block';
        }
    } catch (error) {
        console.error('Logo seçilirken hata:', error);
    }
}

async function saveSettings() {
    try {
        const settings = {
            companyName: companyNameInput.value.trim(),
            companyAddress: companyAddressInput.value.trim(),
            companyPhone: companyPhoneInput.value.trim(),
            companyEmail: companyEmailInput.value.trim(),
            companyWebsite: companyWebsiteInput.value.trim(),
            taxNumber: taxNumberInput.value.trim(),
            // Logo yolu her zaman userData/logo.png olacak
            logoPath: logoPathInput.value.trim(),
            currency: currencySelect.value,
            validityDays: parseInt(validityDaysInput.value) || 30
        };
        
        const result = await ipcRenderer.invoke('save-settings', settings);
        if (result.success) {
            // Ana pencereye ayarların güncellendiğini bildir
            ipcRenderer.send('settings-updated');
            alert('Ayarlar başarıyla kaydedildi!');
            closeWindow();
        } else {
            alert('Ayarlar kaydedilirken hata oluştu: ' + result.error);
        }
    } catch (error) {
        console.error('Ayarlar kaydedilirken hata:', error);
        alert('Ayarlar kaydedilirken bir hata oluştu!');
    }
}

function closeWindow() {
    window.close();
}

// Form validasyonu
function validateForm() {
    const requiredFields = [
        { element: companyNameInput, name: 'Şirket Adı' },
        { element: companyAddressInput, name: 'Adres' },
        { element: companyPhoneInput, name: 'Telefon' },
        { element: companyEmailInput, name: 'E-posta' }
    ];
    
    for (const field of requiredFields) {
        if (!field.element.value.trim()) {
            alert(`Lütfen ${field.name} alanını doldurunuz!`);
            field.element.focus();
            return false;
        }
    }
    
    // E-posta validasyonu
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (companyEmailInput.value.trim() && !emailRegex.test(companyEmailInput.value.trim())) {
        alert('Lütfen geçerli bir e-posta adresi giriniz!');
        companyEmailInput.focus();
        return false;
    }
    
    return true;
}

// Save butonuna tıklandığında validasyon yap
saveSettingsBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (validateForm()) {
        saveSettings();
    }
}); 