const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { jsPDF } = require('jspdf');
require('jspdf-autotable');
require('./DejaVuSans-normal.js');
const os = require('os');

let mainWindow;
let settingsWindow;
const userDataPath = app.getPath('userData');
const LOGO_PATH = path.join(userDataPath, 'logo.png');

function createMainWindow() {
  // Windows için .ico, diğer platformlar için .png kullan
  const iconPath = process.platform === 'win32' 
    ? path.join(__dirname, 'icon.ico')
    : path.join(__dirname, 'icon.png');

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    icon: iconPath,
    title: 'OA Teklif - Teklif Oluşturma',
    frame: true
  });

  mainWindow.setMenu(null);

  mainWindow.loadFile('index.html');

  // Geliştirme modunda DevTools'u aç
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

function createSettingsWindow() {
  if (settingsWindow) {
    settingsWindow.focus();
    return;
  }

  settingsWindow = new BrowserWindow({
    width: 600,
    height: 700,
    parent: mainWindow,
    modal: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    title: 'Ayarlar'
  });

  settingsWindow.loadFile('settings.html');

  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });
}

app.whenReady().then(() => {
  // Varsayılan logo yoksa userData'ya kopyala
  if (!fs.existsSync(LOGO_PATH)) {
    const defaultLogo = path.join(__dirname, 'logos', 'logo.png');
    if (fs.existsSync(defaultLogo)) {
      fs.copyFileSync(defaultLogo, LOGO_PATH);
    }
  }
  createMainWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});

// IPC Handlers
ipcMain.handle('open-settings', () => {
  createSettingsWindow();
});

ipcMain.handle('save-settings', async (event, settings) => {
  try {
    // Kullanıcı yeni logo seçtiyse, userData'ya kopyala
    if (settings.logoPath && settings.logoPath !== LOGO_PATH) {
      if (fs.existsSync(settings.logoPath)) {
        fs.copyFileSync(settings.logoPath, LOGO_PATH);
      }
      settings.logoPath = LOGO_PATH;
    } else if (!settings.logoPath) {
      settings.logoPath = LOGO_PATH;
    }
    fs.writeFileSync(path.join(userDataPath, 'settings.json'), JSON.stringify(settings, null, 2), 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('load-settings', () => {
  try {
    const settingsPath = path.join(userDataPath, 'settings.json');
    if (fs.existsSync(settingsPath)) {
      const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
      // Logo yolu her zaman userData'dan gelsin
      settings.logoPath = LOGO_PATH;
      return { success: true, settings };
    }
    // Varsayılan ayarlar
    return { success: true, settings: { logoPath: LOGO_PATH } };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('select-logo', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Resim Dosyaları', extensions: ['jpg', 'jpeg', 'png', 'gif'] }
    ]
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const selectedPath = result.filePaths[0];
    // Seçilen dosyayı userData'ya kopyala
    fs.copyFileSync(selectedPath, LOGO_PATH);
    return LOGO_PATH;
  }
  return null;
});

function slugify(str) {
  return str
    .toString()
    .toLowerCase()
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-+/g, '-');
}

ipcMain.handle('save-pdf', async (event, pdfData) => {
  // pdfData.customerName kullanılacak
  let slug = 'teklif';
  if (pdfData && pdfData.customerName) {
    slug = slugify(pdfData.customerName);
  }
  const now = new Date();
  const pad = n => n.toString().padStart(2, '0');
  const dateStr =
    pad(now.getDate()) +
    pad(now.getMonth() + 1) +
    now.getFullYear() +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds());
  const defaultName = `${slug}-${dateStr}.pdf`;

  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath: defaultName,
    filters: [
      { name: 'PDF Dosyaları', extensions: ['pdf'] }
    ]
  });

  if (!result.canceled) {
    return result.filePath;
  }
  return null;
});

ipcMain.handle('generate-pdf', async (event, quoteData, pdfPath) => {
  try {
    const doc = new jsPDF({ format: 'a4', unit: 'mm' });
    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(12);
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    let yPosition = margin;

    // Logo ekleme (her zaman userData'daki logo)
    if (fs.existsSync(LOGO_PATH)) {
      try {
        const logoData = fs.readFileSync(LOGO_PATH);
        const logoBase64 = logoData.toString('base64');
        const logoExtension = path.extname(LOGO_PATH).toLowerCase();
        let logoMimeType = 'image/png';
        if (logoExtension === '.jpg' || logoExtension === '.jpeg') logoMimeType = 'image/jpeg';
        else if (logoExtension === '.gif') logoMimeType = 'image/gif';
        const logoHeight = 20;
        doc.addImage(`data:${logoMimeType};base64,${logoBase64}`, 'JPEG', margin, yPosition, 0, logoHeight);
        yPosition += logoHeight + 5;
      } catch (error) {
        console.error('Logo eklenirken hata:', error);
      }
    }

    // Şirket bilgileri
    doc.setFont('DejaVuSans', 'normal');
    doc.setFontSize(18);
    doc.text(quoteData.settings.companyName || 'Şirket Adı', pageWidth - margin, yPosition, { align: 'right' });
    yPosition += 8;
    doc.setFontSize(10);
    if (quoteData.settings.companyAddress) {
      doc.text(quoteData.settings.companyAddress, pageWidth - margin, yPosition, { align: 'right' });
      yPosition += 5;
    }
    if (quoteData.settings.companyPhone) {
      doc.text(`Tel: ${quoteData.settings.companyPhone}`, pageWidth - margin, yPosition, { align: 'right' });
      yPosition += 5;
    }
    if (quoteData.settings.companyEmail) {
      doc.text(`E-posta: ${quoteData.settings.companyEmail}`, pageWidth - margin, yPosition, { align: 'right' });
      yPosition += 5;
    }
    if (quoteData.settings.companyWebsite) {
      doc.text(`Web: ${quoteData.settings.companyWebsite}`, pageWidth - margin, yPosition, { align: 'right' });
      yPosition += 5;
    }
    if (quoteData.settings.taxNumber) {
      doc.text(`Vergi No: ${quoteData.settings.taxNumber}`, pageWidth - margin, yPosition, { align: 'right' });
      yPosition += 8;
    }

    // Başlık
    yPosition = Math.max(yPosition, 40);
    doc.setFontSize(22);
    doc.text('TEKLİF', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 12;

    // Müşteri bilgileri (alt alta)
    doc.setFontSize(12);
    doc.setFont('DejaVuSans', 'normal');
    doc.text('Müşteri:', margin, yPosition);
    yPosition += 6;
    doc.text(quoteData.customerName, margin, yPosition);
    yPosition += 8;

    // Tarih bilgileri
    doc.setFontSize(10);
    doc.text(`Teklif Tarihi: ${quoteData.date}`, margin, yPosition);
    doc.text(`Geçerlilik Tarihi: ${quoteData.validityDate}`, pageWidth - margin, yPosition, { align: 'right' });
    yPosition += 8;

    // Ürün tablosu
    const tableData = quoteData.products.map((product, index) => [
      index + 1,
      product.name,
      product.unit,
      product.quantity,
      formatCurrency(product.unitPrice, quoteData.settings.currency),
      formatCurrency(product.total, quoteData.settings.currency)
    ]);

    doc.autoTable({
      startY: yPosition,
      head: [['Sıra', 'Ürün Adı', 'Birim', 'Adet', 'Birim Fiyat', 'Toplam']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [102, 126, 234],
        textColor: 255,
        fontStyle: 'bold',
        halign: 'center',
        font: 'DejaVuSans',
      },
      styles: {
        font: 'DejaVuSans',
        fontStyle: 'normal',
        fontSize: 10,
        cellPadding: 3,
        overflow: 'linebreak',
      },
      columnStyles: {
        0: { cellWidth: 12, halign: 'center' },
        1: { cellWidth: 60 },
        2: { cellWidth: 22, halign: 'center' },
        3: { cellWidth: 18, halign: 'center' },
        4: { cellWidth: 38, halign: 'right' },
        5: { cellWidth: 38, halign: 'right' },
      },
      didDrawPage: function (data) {
        // Sayfa numarası
        const pageCount = doc.internal.getNumberOfPages();
        const pageSize = doc.internal.pageSize;
        const pageHeight = pageSize.height ? pageSize.height : pageSize.getHeight();
        doc.setFont('DejaVuSans', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(150);
        doc.text(`Sayfa ${doc.internal.getCurrentPageInfo().pageNumber} / ${pageCount}`, pageWidth / 2, pageHeight - 8, { align: 'center' });
      },
      margin: { left: margin, right: margin },
      tableWidth: pageWidth - 2 * margin,
    });

    // Toplam bilgisi (son sayfada tablonun hemen altında)
    let finalY = doc.lastAutoTable.finalY + 20;
    const grandTotal = quoteData.products.reduce((sum, product) => sum + product.total, 0);
    doc.setFontSize(13);
    doc.setFont('DejaVuSans', 'normal');
    // Genel Toplam ve tutarı tek satırda, sağa hizalı, arada boşlukla
    const totalLabel = 'Genel Toplam:';
    const totalValue = formatCurrency(grandTotal, quoteData.settings.currency);
    const totalText = `${totalLabel} ${totalValue}`;
    doc.text(totalText, pageWidth - margin, finalY, { align: 'right' });

    // Alt bilgi
    const footerY = pageHeight - 18;
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.setFont('DejaVuSans', 'normal');
    const validityDays = quoteData.settings.validityDays || 30;
    doc.text(`Bu teklif ${validityDays} gün geçerlidir. Fiyatlarımıza KDV Dahil Değildir.`, pageWidth / 2, footerY, { align: 'center' });

    // PDF'i kaydet
    const pdfBuffer = doc.output('arraybuffer');
    fs.writeFileSync(pdfPath, Buffer.from(pdfBuffer));
    return { success: true };
  } catch (error) {
    console.error('PDF oluşturulurken hata:', error);
    return { success: false, error: error.message };
  }
});

function formatCurrency(amount, currency = '₺') {
  return new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount) + ' ' + currency;
} 