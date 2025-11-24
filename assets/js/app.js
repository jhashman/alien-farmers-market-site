// --- MARKET INTERACTIVITY SCRIPTS ---
// Assumes productData is available globally from data.js

// Utility function to safely find an element
const getEl = (id) => document.getElementById(id);

/**
 * Converts a currency value into the target currency using the EXCHANGE_RATE object.
 * @param {number} value - The numerical price.
 * @param {string} fromCurrency - The source currency code (e.g., 'KR').
 * @param {string} toCurrency - The target currency code (e.g., 'USD').
 * @returns {string} - The formatted conversion result.
 */
function convertCurrency(value, fromCurrency, toCurrency) {
    if (value === null) return 'N/A';
    const rateKey = `${fromCurrency}_TO_${toCurrency}`;
    const rate = EXCHANGE_RATE[rateKey];
    if (rate) {
        const convertedValue = (value * rate).toFixed(2);
        if (toCurrency === 'USD') {
            return `$${convertedValue} EC (Earth Credits)`;
        }
        return `${convertedValue} ${toCurrency}`;
    }
    return `Unknown Rate for ${fromCurrency} to ${toCurrency}`;
}

/**
 * Renders the currency conversion table on the pricing page.
 */
function renderConversionTable() {
    const tableBody = getEl('conversion-table-body');
    if (!tableBody) return;

    // Define the conversion rows: Source, Target, Rate
    const conversions = [
        { from: 'KR', to: 'ZP', rate: EXCHANGE_RATE.KR_TO_ZP },
        { from: 'ZP', to: 'KR', rate: EXCHANGE_RATE.ZP_TO_KR },
        { from: 'KR', to: 'SP', rate: EXCHANGE_RATE.KR_TO_SP },
        { from: 'SP', to: 'KR', rate: EXCHANGE_RATE.SP_TO_KR },
        { from: 'ZP', to: 'SP', rate: EXCHANGE_RATE.ZP_TO_SP },
        { from: 'SP', to: 'ZP', rate: EXCHANGE_RATE.SP_TO_ZP },
        { from: 'ZP', to: 'USD', rate: EXCHANGE_RATE.ZP_TO_USD, note: 'Symbolic Earth Value' },
        { from: 'KR', to: 'USD', rate: EXCHANGE_RATE.KR_TO_USD, note: 'Symbolic Earth Value' },
        { from: 'SP', to: 'USD', rate: EXCHANGE_RATE.SP_TO_USD, note: 'Symbolic Earth Value' }
    ];

    tableBody.innerHTML = conversions.map(c => `
        <tr class="hover:bg-indigo-900/50">
            <td class="p-3 whitespace-nowrap text-xl font-mono">${c.from}</td>
            <td class="p-3 whitespace-nowrap text-2xl font-bold text-teal-400">→</td>
            <td class="p-3 whitespace-nowrap text-xl font-mono">${c.to}</td>
            <td class="p-3 text-center text-lg">${c.rate}</td>
            <td class="p-3 text-sm text-gray-400">${c.note || ''}</td>
        </tr>
    `).join('');
}


/**
 * Renders all product cards on the main market.html page.
 */
function renderMarketCards() {
    const marketGrid = getEl('market-grid');
    if (!marketGrid) return;

    marketGrid.innerHTML = alienProduce.map(product => {
        // Determine the primary price and currency
        let primaryPrice = product.price_kr || product.price_zp || product.price_sp;
        let primaryCurrency = product.price_kr ? 'KR' : product.price_zp ? 'ZP' : product.price_sp ? 'SP' : 'N/A';

        // Convert the price to Earth Credits for quick comparison
        let usdPrice = primaryPrice ? convertCurrency(primaryPrice, primaryCurrency, 'USD') : 'Price Varies';

        return `
            <div class="bg-gray-800/70 p-5 rounded-xl border border-teal-600/50 shadow-neon hover:shadow-teal-400/50 transition duration-300 flex flex-col">
                <div class="h-48 overflow-hidden rounded-lg mb-4">
                    <img src="${product.img}" alt="${product.name}" class="w-full h-full object-cover object-center transition duration-500 hover:scale-105">
                </div>
                <h2 class="text-2xl font-extrabold text-teal-300 mb-1">${product.name}</h2>
                <p class="text-sm text-gray-400 mb-3 italic">Origin: ${product.origin}</p>
                
                <div class="flex items-center justify-between mt-auto pt-2">
                    <div>
                        <p class="text-lg font-bold text-yellow-300">
                            Price: ${primaryPrice ? `${primaryPrice} ${primaryCurrency}` : 'BARTER ONLY'}
                        </p>
                        <p class="text-xs text-gray-500 translator-price" data-price="${primaryPrice}" data-currency="${primaryCurrency}">
                            ~ ${usdPrice}
                        </p>
                    </div>
                    <a href="market.html#${product.id}" onclick="showProductDetail('${product.id}')" class="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-4 rounded-full text-sm transition">
                        Inspect
                    </a>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Renders the product detail view (simulated pop-up or section).
 * @param {string} productId - The ID of the product.
 */
function showProductDetail(productId) {
    const product = alienProduce.find(p => p.id === productId);
    const detailView = getEl('product-detail-view');
    if (!product || !detailView) return;

    // Determine the primary price and currency
    let primaryPrice = product.price_kr || product.price_zp || product.price_sp;
    let primaryCurrency = product.price_kr ? 'KR' : product.price_zp ? 'ZP' : product.price_sp ? 'SP' : 'N/A';

    detailView.innerHTML = `
        <div class="fixed inset-0 bg-black/90 z-40 flex items-center justify-center p-4" onclick="hideProductDetail()">
            <div class="bg-gray-900 border border-teal-500/50 rounded-xl max-w-4xl w-full p-8 relative shadow-2xl shadow-teal-700/30" onclick="event.stopPropagation()">
                <button onclick="hideProductDetail()" class="absolute top-4 right-4 text-gray-400 hover:text-red-400 text-3xl font-bold">&times;</button>
                
                <div class="md:flex md:space-x-8">
                    <div class="md:w-1/2">
                        <img src="${product.img}" alt="${product.name}" class="rounded-lg mb-4 border border-indigo-700/50">
                        <h1 class="text-4xl font-extrabold text-teal-400 mb-2">${product.name}</h1>
                        <p class="text-sm text-gray-500 mb-4">Origin: ${product.origin}</p>
                        
                        <div class="text-lg text-yellow-300 font-bold mb-4">
                            Price: ${primaryPrice ? `${primaryPrice} ${primaryCurrency}` : 'BARTER ONLY'}
                        </div>

                        <p class="text-gray-300 mb-4">${product.description}</p>
                        
                        <div class="bg-gray-800 p-4 rounded-lg">
                            <h3 class="text-xl text-indigo-400 mb-2">Nutritional Data</h3>
                            <p class="text-gray-400 text-sm">${product.nutrients}</p>
                            <h3 class="text-xl text-indigo-400 mt-3 mb-2">Preparation Notes</h3>
                            <p class="text-gray-400 text-sm">${product.preparation}</p>
                        </div>
                    </div>

                    <div class="md:w-1/2 mt-6 md:mt-0">
                        <h2 class="text-3xl font-bold text-pink-400 mb-4">The Taste Test Protocol</h2>
                        
                        <label for="taste-level" class="block text-gray-300 mb-2">How brave are you? (Level 1 = Safe, Level 5 = Bizarre)</label>
                        <input type="range" id="taste-level" min="1" max="5" value="1" step="1" 
                            class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer range-lg mb-4"
                            oninput="updateTasteDescription(this.value, '${product.id}')">

                        <div id="taste-output" class="bg-gray-700 p-4 rounded-lg border border-pink-400/50">
                            <h4 class="text-xl text-pink-300 font-semibold mb-2">Taste Profile (Level 1)</h4>
                            <p class="text-gray-300">${product.taste_safe}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    detailView.classList.remove('hidden');
    // Change the URL hash to allow back button to close the modal
    window.location.hash = productId;
}

/**
 * Updates the taste description based on the slider value.
 */
function updateTasteDescription(level, productId) {
    const product = alienProduce.find(p => p.id === productId);
    const tasteOutput = getEl('taste-output');
    if (!product || !tasteOutput) return;

    let title = 'Taste Profile (Level 1)';
    let description = product.taste_safe;
    let colorClass = 'text-pink-300';
    let borderColor = 'border-pink-400/50';

    if (level >= 3) {
        title = 'Taste Profile (Level ' + level + ': Strange)';
        description = product.taste_safe + ' ' + product.taste_bizarre.split('.').slice(0, 1).join('.') + '.'; // Mild Bizarre
        colorClass = 'text-yellow-400';
        borderColor = 'border-yellow-400/50';
    }
    if (level == 5) {
        title = 'Taste Profile (Level 5: WARNING - BIZARRE)';
        description = product.taste_bizarre; // Full Bizarre
        colorClass = 'text-red-400';
        borderColor = 'border-red-600/50';
    }

    tasteOutput.className = `bg-gray-700 p-4 rounded-lg border ${borderColor}`;
    tasteOutput.innerHTML = `
        <h4 class="text-xl ${colorClass} font-semibold mb-2">${title}</h4>
        <p class="text-gray-300">${description}</p>
    `;
}

/**
 * Hides the product detail view and clears the hash.
 */
function hideProductDetail() {
    const detailView = getEl('product-detail-view');
    if (detailView) {
        detailView.classList.add('hidden');
    }
    window.location.hash = '';
}

/**
 * Checks URL hash on load to see if a product detail should be shown.
 */
function checkHashForDetail() {
    const hash = window.location.hash.substring(1);
    if (hash && alienProduce.find(p => p.id === hash)) {
        showProductDetail(hash);
    }
}


// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    // Check which page we are on and render the appropriate data
    const pathname = window.location.pathname;

    if (pathname.includes('market.html')) {
        renderMarketCards();
        checkHashForDetail();
    }
    if (pathname.includes('pricing.html')) {
        renderConversionTable();
    }
});

// Listener for the back/forward button to close the modal
window.addEventListener('hashchange', () => {
    if (window.location.hash === '') {
        hideProductDetail();
    }
    // Also re-check the hash to open if needed
    checkHashForDetail();
});