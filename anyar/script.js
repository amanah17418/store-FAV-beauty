// --- ELEMEN HALAMAN ---
const loginPage = document.getElementById('login-page');
const posPage = document.getElementById('pos-page');

const loginForm = document.getElementById('login-form');
const logoutBtn = document.getElementById('logout-btn');
const loginMessageEl = document.getElementById('login-message');

// Elemen Kasir
const productListEl = document.getElementById('product-list');
const cartBodyEl = document.getElementById('cart-body');

// Diskon dan Subtotal
const subTotalBeforeDiscountEl = document.getElementById('sub-total-before-discount');
const discountInput = document.getElementById('discount-input'); // INPUT DISKON
const grandTotalEl = document.getElementById('grand-total');

const totalItemsEl = document.getElementById('total-items');
const processPaymentBtn = document.getElementById('process-payment-btn');
const barcodeInputEl = document.getElementById('barcode-input');
const scanBarcodeBtn = document.getElementById('scan-barcode-btn');
const categoryBtns = document.querySelectorAll('.category-btn');
const receiptDisplayEl = document.getElementById('receipt-display');

// Elemen Pembayaran
const consumerCashInput = document.getElementById('consumer-cash');
const changeAmountEl = document.getElementById('change-amount');
const printReceiptBtn = document.getElementById('print-receipt-btn'); 

// Element Scanner Modal
const scannerModal = document.getElementById('scanner-modal');
const closeBtn = document.querySelector('.close-btn');
let isScanning = false;
const scannerResultText = document.getElementById('scanner-result-text');


// --- DATA PRODUK DAN KERANJANG ---
const products = [
     { id: '8998866105682', name: 'Lovely White UV', price: 17000, stock: 150, category: 'Body Care', image: 'Lovely White UV.jpg' },
    { id: '8997207558668', name: 'Salsa Bleach Body Serum', price: 35000, stock: 120, category: 'body care', image: 'Salsa Bleach Body Serum.jpg' },
    { id: '8809639400876', name: 'Glad2Glow Panthenol Micellar Water', price: 45000, stock: 100, category: 'Cleansing Face', image: 'Glad2Glow PantHenol Micellar Water.jpg' },
    { id: '8992796011273', name: 'Pembersih Viva', price: 8000, stock: 40, category: 'Cleansing Face', image: 'Pembersih Viva.jpg' },
    { id: '8992796011358', name: 'Face Tonic Viva', price: 8000, stock: 60, category: 'Cleansing Face', image: 'Face Tonic Viva.jpg' },
    { id: '7554411566554', name: 'Skintific Ceramide Gel', price: 95000, stock: 100, category: 'Moisturizer', image: 'Skintific Ceramide Gel.jpg' },
    { id: '8997219895164', name: 'Finally Found You Mois', price: 100000, stock: 100, category: 'Moisturizer', image: 'Finally Found You Mois.jpg' },
    { id: '6941845844647', name: 'Focalure Lip Balm', price: 15000, stock: 120, category: 'Lips', image: 'Focalure Lip Balm.jpg' },
    { id: '6941845847761', name: 'Focalure Lip Matte', price: 35000, stock: 120, category: 'Lips', image: 'Focalure Lip Matte.jpg' },
    { id: '6941845844135', name: 'Focalure Liquid Balm', price: 30000, stock: 120, category: 'Lips', image: 'Focalure Liquid Balm.jpg' },
    { id: '6941845851980', name: 'Focalure Matte Liquid', price: 35000, stock: 120, category: 'Lips', image: 'Focalure Matte Liquid.jpg' },
    { id: '6941845846344', name: 'Focalure Lasting Lipcream', price: 27000, stock: 100, category: 'Lips', image: 'Focalure Lasting Lipcream.jpg' },
    
];

let cart = []; 


// --- FUNGSI UTILITAS ---
const formatRupiah = (number) => {
    const absoluteNumber = Math.abs(number);
    const formatted = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(absoluteNumber);
    return number < 0 ? `- ${formatted}` : formatted;
};

const calculateTotals = () => {
    // 1. Hitung Subtotal Awal (sebelum diskon)
    let subTotal = cart.reduce((total, item) => total + (item.qty * item.price), 0);
    let totalItems = cart.reduce((total, item) => total + item.qty, 0);
    
    // 2. Ambil nilai diskon
    const discountPercent = parseFloat(discountInput.value) || 0;
    
    // 3. Hitung Diskon dan Grand Total
    const discountAmount = subTotal * (discountPercent / 100);
    const grandTotal = subTotal - discountAmount;

    return { subTotal, grandTotal, totalItems, discountPercent, discountAmount };
};


// Fungsi untuk beralih tampilan halaman
const showPage = (pageId) => {
    loginPage.classList.add('hidden');
    posPage.classList.add('hidden');
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.remove('hidden');
    }

    if (pageId === 'pos-page') {
        renderProducts(); 
        updatePaymentDetails(); 
    }
};

// --- LOGIKA PEMBAYARAN & DISKON ---
const updatePaymentDetails = () => {
    const { subTotal, grandTotal, totalItems } = calculateTotals();
    const consumerCash = parseFloat(consumerCashInput.value) || 0; 
    const change = consumerCash - grandTotal;

    // Perbarui tampilan
    subTotalBeforeDiscountEl.textContent = formatRupiah(subTotal); 
    grandTotalEl.textContent = formatRupiah(grandTotal);
    totalItemsEl.textContent = totalItems;
    changeAmountEl.textContent = formatRupiah(change);

    // Aktifkan tombol proses jika uang konsumen cukup dan keranjang tidak kosong
    processPaymentBtn.disabled = grandTotal <= 0 || consumerCash < grandTotal;
};

// Event listener untuk input Uang Konsumen dan Diskon
consumerCashInput.addEventListener('input', updatePaymentDetails);
discountInput.addEventListener('input', () => {
    // Batasi input diskon antara 0 dan 100
    let val = parseFloat(discountInput.value);
    if (val < 0 || isNaN(val)) discountInput.value = 0;
    if (val > 100) discountInput.value = 100;
    updatePaymentDetails();
});


// --- AUTENTIKASI LOGIKA ---
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const usernameInput = document.getElementById('username').value;
    const passwordInput = document.getElementById('password').value;

    if (usernameInput === 'adminfav' && passwordInput === '123') {
        localStorage.setItem('isLoggedIn', 'true');
        showPage('pos-page');
    } else {
        loginMessageEl.textContent = 'Username atau Password salah!';
        setTimeout(() => loginMessageEl.textContent = '', 3000);
    }
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('isLoggedIn');
    showPage('login-page');
    cart = [];
    consumerCashInput.value = 0;
    discountInput.value = 0; 
    renderCart();
    renderProducts();
});

if (localStorage.getItem('isLoggedIn') === 'true') {
    showPage('pos-page');
} else {
    showPage('login-page');
}


// --- LOGIKA KASIR INTI & RENDER ---
const changeQuantity = (productId, change) => {
    const item = cart.find(i => i.id === productId);
    const productData = products.find(p => p.id === productId);

    if (item && productData) {
        const newQty = item.qty + change;
        if (newQty <= 0) {
            removeItemFromCart(productId);
            return;
        }
        if (newQty > productData.stock) {
            alert(`Maksimal stok yang tersedia untuk ${productData.name} adalah ${productData.stock} pcs.`);
            return;
        }
        item.qty = newQty;
        renderCart();
    }
};

const addItemToCart = (productId, quantity = 1) => { 
    const product = products.find(p => p.id === productId);

    if (!product) {
        alert(`Produk dengan ID/Barcode ${productId} tidak ditemukan.`);
        return;
    }
    if (product.stock < quantity) {
        alert(`Stok tidak cukup! Hanya tersisa ${product.stock} pcs untuk ${product.name}.`);
        return;
    }

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        if (product.stock >= existingItem.qty + quantity) {
            existingItem.qty += quantity;
        } else {
            alert('Penambahan gagal, stok tidak cukup!');
            return;
        }
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            qty: quantity
        });
    }

    barcodeInputEl.value = `${product.name} berhasil ditambahkan!`;
    setTimeout(() => barcodeInputEl.value = '', 1000); 
    
    renderCart();
};

const removeItemFromCart = (productId) => {
    cart = cart.filter(item => item.id !== productId);
    renderCart();
};


const renderProducts = (category = 'all') => {
    productListEl.innerHTML = '';
    const filteredProducts = category === 'all' 
        ? products 
        : products.filter(p => p.category === category);

    filteredProducts.forEach(product => {
        const card = document.createElement('div');
        card.classList.add('product-card');
        card.setAttribute('data-id', product.id);
        
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}"> 
            <p>${product.name}</p>
            <p class="price">${formatRupiah(product.price)}</p>
            <p class="note">Stok: ${product.stock}</p>
        `;
        card.addEventListener('click', () => addItemToCart(product.id, 1)); 
        productListEl.appendChild(card);
    });
};

categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelector('.category-btn.active')?.classList.remove('active');
        btn.classList.add('active');
        const category = btn.getAttribute('data-category');
        renderProducts(category);
    });
});


const renderCart = () => {
    cartBodyEl.innerHTML = '';
     
    const { totalItems } = calculateTotals();

    cart.forEach(item => {
        const subtotal = item.qty * item.price;
        const row = cartBodyEl.insertRow();
        row.innerHTML = `
            <td>${item.name}</td>
            <td class="qty-control">
                <button class="qty-btn minus-btn" data-id="${item.id}">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn plus-btn" data-id="${item.id}">+</button>
            </td>
            <td>${formatRupiah(item.price)}</td>
            <td>${formatRupiah(subtotal)}</td>
            <td><button class="remove-btn" data-id="${item.id}">Hapus</button></td>
        `;
    });

    totalItemsEl.textContent = totalItems;
    updatePaymentDetails(); 

    // Attach event listeners 
    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productId = e.target.getAttribute('data-id');
            const change = e.target.classList.contains('plus-btn') ? 1 : -1;
            changeQuantity(productId, change);
        });
    });
    
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            removeItemFromCart(e.target.getAttribute('data-id'));
        });
    });
};

// Event listener untuk input Barcode (Manual)
barcodeInputEl.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const barcode = barcodeInputEl.value.trim();
        if (barcode) {
            addItemToCart(barcode, 1); 
            barcodeInputEl.value = ''; 
        }
    }
});


// --- LOGIKA BARCODE SCANNER DENGAN QUAGGAJS ---

const startScanner = () => {
    if (isScanning) return;
    isScanning = true;
    scannerModal.style.display = 'block'; 

    if (typeof Quagga === 'undefined') {
        scannerResultText.textContent = "Library QuaggaJS belum dimuat. Pastikan koneksi internet stabil.";
        isScanning = false;
        scannerModal.style.display = 'none';
        return;
    }

    Quagga.init({
        inputStream : {
            name : "Live",
            type : "LiveStream",
            target: document.querySelector('#interactive'), 
            constraints: {
                width: 600,
                height: 300,
                facingMode: "environment" 
            }
        },
        decoder : {
            readers : ["ean_reader", "code_128_reader", "upc_reader"] 
        }
    }, (err) => {
        if (err) {
            scannerResultText.textContent = `Gagal mengaktifkan kamera: ${err ? err.message : 'Error tidak diketahui'}.`;
            isScanning = false;
            scannerModal.style.display = 'none';
            return
        }
        Quagga.start();
        scannerResultText.textContent = "Arahkan kamera ke barcode produk...";
    });

    Quagga.onDetected((result) => {
        const code = result.codeResult.code;
        scannerResultText.textContent = `Barcode Terdeteksi: ${code}`;
        
        if (code && isScanning) {
            stopScanner(); 
            addItemToCart(code, 1); 
        }
    });
};

const stopScanner = () => {
    if (!isScanning) return;
    if (typeof Quagga !== 'undefined' && Quagga.initialized) {
        Quagga.stop();
    }
    scannerModal.style.display = 'none'; 
    isScanning = false;
    scannerResultText.textContent = "";
};

scanBarcodeBtn.addEventListener('click', startScanner);
closeBtn.addEventListener('click', stopScanner);

if (typeof Quagga !== 'undefined') {
    Quagga.onProcessed((result) => {
        const drawingCtx = Quagga.canvas.ctx.overlay;
        if (result && result.box) {
            Quagga.ImageDebug.drawPath(result.box, {x: 0, y: 1}, drawingCtx, {color: "green", lineWidth: 2});
        }
    });
}


// --- LOGIKA PEMBAYARAN FINAL, STRUK, & CETAK ---

// script.js (Ganti seluruh fungsi ini)

const createReceiptContent = (cartItems, totals, cash, change) => {
    const { subTotal, grandTotal, discountPercent, discountAmount } = totals;
    
    // **BAGIAN TEKS STRUK (Menggunakan format preformatted)**
    let receiptText = `
           *** Beauty Checkout Store ***
        Tanggal: ${new Date().toLocaleDateString('id-ID')} Pukul: ${new Date().toLocaleTimeString('id-ID')}
    --------------------------------------
    
    Item                 Qty    Harga    Subtotal
    --------------------------------------
    `;

    cartItems.forEach(item => {
        const itemName = item.name.padEnd(20).substring(0, 20);
        const itemQty = String(item.qty).padStart(3);
        const itemPrice = String(item.price).padStart(7);
        const itemSubtotal = String(item.qty * item.price).padStart(8);
        receiptText += `${itemName}  ${itemQty}   ${itemPrice}  ${itemSubtotal}\n`;
    });

    // Tambahkan detail diskon dan pembayaran
    receiptText += `
    --------------------------------------
    SUBTOTAL: ${formatRupiah(subTotal).padStart(32)}
    DISKON (${discountPercent}%): ${formatRupiah(discountAmount).padStart(26)}
    --------------------------------------
    TOTAL BAYAR: ${formatRupiah(grandTotal).padStart(29)}
    UANG KONSUMEN: ${formatRupiah(cash).padStart(27)}
    KEMBALIAN: ${formatRupiah(change).padStart(31)}
    --------------------------------------
        
    *** Terima Kasih Sudah Berbelanja! ***
    `;
    
    // **BAGIAN PEMBENTUKAN KONTEN HTML LENGKAP**
    // Kita sisipkan tag <img> di sini, lalu diikuti tag <pre> untuk teks.
    
    let receiptHTML = `
        <div class="receipt-header">
            <img src="logotoko.jpg" alt="Logo Toko" class="receipt-logo"> 
        </div>
        <pre>${receiptText}</pre>
    `;
    
    return receiptHTML;
};


// FUNGSI UNTUK MENCETAK STRUK
const printReceipt = () => {
    window.print(); 
};

printReceiptBtn.addEventListener('click', printReceipt);

processPaymentBtn.addEventListener('click', () => {
    const totals = calculateTotals();
    const consumerCash = parseFloat(consumerCashInput.value) || 0;
    const change = consumerCash - totals.grandTotal;

    if (cart.length === 0) {
        alert("Keranjang belanja masih kosong!");
        return;
    }

    if (consumerCash < totals.grandTotal) {
        alert("Uang Konsumen tidak mencukupi!");
        return;
    }

   const receiptHTML = createReceiptContent(cart, totals, consumerCash, change);
    
    // Tampilkan struk
    receiptDisplayEl.innerHTML = receiptHTML;
    
    // Update Stok
    cart.forEach(cartItem => {
        const productIndex = products.findIndex(p => p.id === cartItem.id);
        if (productIndex !== -1) {
            products[productIndex].stock -= cartItem.qty;
        }
    });

    // Reset Kasir dan Aktifkan Tombol Cetak
    alert(`Pembayaran berhasil! Total: ${formatRupiah(totals.grandTotal)}, Kembalian: ${formatRupiah(change)}.`);
    
    console.log("Tombol Cetak Aktif!");
    printReceiptBtn.disabled = false; // (1) Tombol AKTIF

    cart = [];
    consumerCashInput.value = 0; // Reset input cash
    discountInput.value = 0; // Reset input diskon
    renderCart();
    renderProducts(document.querySelector('.category-btn.active')?.getAttribute('data-category') || 'all');
});