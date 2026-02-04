const ELEMENT_ID = "tradera-total-price-addon";

let cachedShipping = 0;       // Här sparar vi frakten
let lastUrl = location.href;  // Här sparar vi vilken sida vi är på


function parsePrice(text) {
  if (!text) return 0;
  let cleanText = text.replace(/&nbsp;/g, ' ').replace(/\s/g, '').replace(',', '.');
  const match = cleanText.match(/(\d+(\.\d+)?)/);
  if (match) return parseFloat(match[0]);
  return 0;
}

function calculateProtection(price) {
  if (price <= 0) return 0;
  return Math.round(price * 0.05 + 2);
}


function calculateAndDisplay() {
  if (location.href !== lastUrl) {
    cachedShipping = 0;
    lastUrl = location.href;
    console.log("Ny sida detekterad - nollställer fraktminne.");
  }

  const auctionEl = document.querySelector('[data-sentry-component="AnimateOnValueChange"]');
  const fixedPriceEl = document.querySelector('.bid-details-amount');
  const protectionEl = document.getElementById('buyer-protection-info');
  
  let currentFoundShipping = null; 
  
  const allButtons = document.querySelectorAll('button');
  let hasBuyNowButton = false;

  for (let btn of allButtons) {
    const txt = btn.innerText;
    
    if (txt.includes("Frakt") && /\d/.test(txt)) {
      currentFoundShipping = parsePrice(txt);
    }
    
    if (txt.includes("Köp nu") || (btn.getAttribute("aria-label") && btn.getAttribute("aria-label").includes("Köp nu"))) {
      hasBuyNowButton = true;
    }
  }

  if (currentFoundShipping !== null) {
    cachedShipping = currentFoundShipping;
  } 
  const shipping = cachedShipping;

  let auctionPrice = 0;
  if (auctionEl) auctionPrice = parsePrice(auctionEl.innerText);

  let fixedPrice = 0;
  if (fixedPriceEl) fixedPrice = parsePrice(fixedPriceEl.innerText);

  if (auctionPrice === 0 && fixedPrice === 0) return;

  let rowsHTML = "";

  const createRow = (label, price) => {
    const protection = calculateProtection(price);
    const total = price + protection + shipping;
    
    return `
      <div style="padding: 10px; border-bottom: 1px solid #c8e6c9;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-weight:bold; color:#1b5e20;">${label}:</span>
          <span style="font-size: 1.2em; font-weight:bold;">${total.toLocaleString('sv-SE')} kr</span>
        </div>
        <div style="font-size: 11px; font-weight: normal; margin-top: 4px; color: #444;">
          (Pris ${price} + Skydd ${protection} + Frakt ${shipping})
        </div>
      </div>
    `;
  };

  if (auctionPrice > 0) {
    rowsHTML += createRow("Totalt Bud", auctionPrice);
  }

  if (fixedPrice > 0 && hasBuyNowButton) {
    rowsHTML += createRow("Totalt Köp Nu", fixedPrice);
  }

  // 6. Rita ut rutan
  const existingBox = document.getElementById(ELEMENT_ID);
  
  const currentContentHash = `${auctionPrice}-${fixedPrice}-${shipping}-${hasBuyNowButton}`;
  
  if (existingBox) {
    if (existingBox.dataset.hash === currentContentHash) return; 
    existingBox.remove(); 
  }

  if (rowsHTML === "") return;

  const box = document.createElement("div");
  box.id = ELEMENT_ID;
  box.dataset.hash = currentContentHash;
  box.className = "tradera-total-box";
  
  box.style.marginTop = "15px";
  box.style.marginBottom = "15px";
  box.style.padding = "15px";
  box.style.backgroundColor = "#e8f5e9"; 
  box.style.border = "2px solid #2e7d32"; 
  box.style.borderRadius = "8px";
  box.style.color = "#1b5e20";
  box.style.fontFamily = "sans-serif";
  box.style.zIndex = "9999";
  
  box.innerHTML = `
    ${rowsHTML}
    <style>#${ELEMENT_ID} > div:last-child { border-bottom: none !important; margin-bottom: 0; padding-bottom: 0; }</style>
  `;

  // 7. Placering
  if (protectionEl) {
    protectionEl.parentNode.insertBefore(box, protectionEl.nextSibling);
  } 
  else if (auctionEl) {
    const parentContainer = auctionEl.closest('div'); 
    if (parentContainer) {
      parentContainer.appendChild(box);
    } else {
      auctionEl.parentNode.appendChild(box);
    }
  }
  else if (fixedPriceEl) {
    const parentContainer = fixedPriceEl.closest('div');
    if (parentContainer) {
       parentContainer.appendChild(box);
    } else {
       fixedPriceEl.parentNode.insertBefore(box, fixedPriceEl.nextSibling);
    }
  }
}

// Kör direkt
calculateAndDisplay();

// Bevaka ändringar
const observer = new MutationObserver(() => {
  calculateAndDisplay();
});

observer.observe(document.body, { childList: true, subtree: true });