let cars = []; let settings = {};
const $ = s => document.querySelector(s);
const safe = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const gbp = n => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(Number(n) || 0);
const photo = p => p && String(p).trim() ? String(p) : '';
function getCarImages(c) {
    const gallery = Array.isArray(c.gallery)
        ? c.gallery
        : [];

    return [...new Set([
        c.image,
        ...gallery,
        c.image2,
        c.image3
    ].filter(photo))];
}
const carPlaceholder = `<div class="placeholder"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 39l5-16a7 7 0 016-5h22a7 7 0 016 5l5 16M8 39h48v12H8zM16 51v5M48 51v5M8 39l6-5h36l6 5"/><circle cx="17" cy="44" r="2"/><circle cx="47" cy="44" r="2"/></svg>CAR PHOTO COMING SOON</div>`;
function whatsapp(message) { return `https://wa.me/${String(settings.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(message)}` }
function render() { const query = $('#searchInput').value.toLowerCase().trim(), max = $('#priceFilter').value, gear = $('#gearFilter').value, status = $('#statusFilter').value; const filtered = cars.filter(c => String(c.title || '').toLowerCase().includes(query) && (max === 'all' || Number(c.weekly_price) <= Number(max)) && (gear === 'all' || c.transmission === gear) && (status === 'all' || c.status === 'Available')); $('#listingCount').textContent = `${filtered.length} vehicle${filtered.length === 1 ? '' : 's'} found`; $('#carGrid').innerHTML = filtered.length ? filtered.map(c => { const i = cars.indexOf(c), images = getCarImages(c), img = images[0]; return `<article class="car-card"><div class="car-image">${images.length > 1 ? `<span class="photo-count">${images.length} photos</span>` : ''}${img ? `<img src="${safe(img)}" alt="${safe(c.title)}" loading="lazy" onerror="this.replaceWith(document.createTextNode('Car photo coming soon'))">` : carPlaceholder}<span class="status ${safe(String(c.status || '').toLowerCase())}">${safe(c.status || 'Available')}</span></div><div class="car-body"><h3>${safe(c.title)}</h3><p class="car-subtitle">${safe(c.year)} ${safe(c.transmission || '')} ${safe(c.fuel || '')}</p><p class="car-weekly">From just <strong>${gbp(c.weekly_price)}/week</strong></p><dl class="car-spec-list"><div><dt>Fuel Type</dt><dd>${safe(c.fuel || 'Not specified')}</dd></div><div><dt>Transmission</dt><dd>${safe(c.transmission || 'Not specified')}</dd></div><div><dt>Mileage</dt><dd>${Number(c.mileage || 0).toLocaleString('en-GB')} miles</dd></div><div><dt>Deposit</dt><dd>${gbp(c.deposit)}</dd></div></dl><button class="card-btn" data-car="${i}">VIEW</button></div></article>` }).join('') : '<div class="empty">No cars match your search. Try changing the filters.</div>' }
async function init() { try { const res = await fetch('/data.json', { cache: 'no-store' }); if (!res.ok) throw new Error('Failed to load inventory'); ({ cars, settings } = await res.json()); cars = cars.sort((a, b) => Number(b.featured) - Number(a.featured)); document.title = `${settings.business_name} | Rent to Buy Cars`; $('#brandName').innerHTML = `${safe(settings.business_name)}<small>RENT TO BUY CARS</small>`; $('#footerName').innerHTML = `${safe(settings.business_name)}<small>RENT TO BUY CARS</small>`; $('#copyrightName').textContent = settings.business_name; $('#heroTitle').textContent = settings.hero_title; $('#heroSubtitle').textContent = settings.hero_subtitle; if ($('#heroImage')) { $('#heroImage').src = settings.hero_image || '/images/OAJ1.jpg'; } $('#contactPhone').textContent = settings.phone; $('#contactPhone').href = `tel:${settings.phone.replace(/[^+\d]/g, '')}`; $('#callMain').href = $('#contactPhone').href; $('#contactEmail').textContent = settings.email; $('#contactEmail').href = `mailto:${settings.email}`; $('#footerEmail').href = `mailto:${settings.email}`; $('#contactAddress').textContent = settings.address; const wa = whatsapp(`Hi, I'd like to find out more about your rent to buy cars.`); $('#whatsappMain').href = wa; $('#floatingWhatsapp').href = wa; $('#whatsappMain').target = '_blank'; $('#floatingWhatsapp').target = '_blank'; if (settings.logo) { const mark = document.querySelectorAll('.brand-mark'); mark.forEach(el => { el.innerHTML = `<img src="${safe(settings.logo)}" alt="Logo" style="max-width:100%;max-height:100%;object-fit:contain">` }) } render() } catch (e) { console.error(e); $('#carGrid').innerHTML = '<div class="empty">Unable to load listings. Please try again later.</div>'; $('#listingCount').textContent = 'Unavailable' } }
['#searchInput', '#priceFilter', '#gearFilter', '#statusFilter'].forEach(s => $(s).addEventListener(s === '#searchInput' ? 'input' : 'change', render)); $('#carGrid').addEventListener('click', e => { const b = e.target.closest('[data-car]'); if (b) showCar(Number(b.dataset.car)) }); $('#closeDialog').onclick = () => $('#carDialog').close(); $('#carDialog').addEventListener('click', e => { if (e.target === $('#carDialog')) $('#carDialog').close() }); $('#menuToggle').onclick = () => { const open = $('#mainNav').classList.toggle('open'); $('#menuToggle').setAttribute('aria-expanded', open) }; document.querySelectorAll('#mainNav a').forEach(a => a.onclick = () => $('#mainNav').classList.remove('open')); $('#year').textContent = new Date().getFullYear(); init();
function showCar(i) {
    const c = cars[i];
    if (!c) return;

    const imgs = getCarImages(c);
    let current = 0;

    const msg = `Hi, I'm interested in the ${c.year} ${c.title} listed at ${gbp(c.weekly_price)} per week. Is it available?`;

    $('#dialogBody').innerHTML = `
        <div class="dialog-content">

            <div class="dialog-images">
                ${imgs.length ? `
                    <div class="vehicle-gallery"
                         id="vehicleGallery">

                        <img id="mainDialogImage"
                             src="${safe(imgs[0])}"
                             alt="${safe(c.title)}">

                        ${imgs.length > 1 ? `
                            <button type="button"
                                    class="gallery-arrow prev"
                                    id="prevPhoto"
                                    aria-label="Previous photo">
                                &#10094;
                            </button>

                            <button type="button"
                                    class="gallery-arrow next"
                                    id="nextPhoto"
                                    aria-label="Next photo">
                                &#10095;
                            </button>

                            <span class="gallery-counter"
                                  id="galleryCounter">
                                1 / ${imgs.length}
                            </span>
                        ` : ''}
                    </div>
                ` : `
                    <div class="no-photo">
                        Vehicle photos coming soon
                    </div>
                `}
            </div>

            <div class="dialog-info">

                <div class="section-tag">
                    ${safe(c.status || 'Available')}
                </div>

                <h2>${safe(c.year)} ${safe(c.title)}</h2>

                <div class="dialog-price">
                    ${gbp(c.weekly_price)}
                    <small>/ week</small>
                </div>

                <div class="specs">
                    <span>${safe(c.transmission || 'Not specified')}</span>
                    <span>${safe(c.fuel || 'Not specified')}</span>
                    <span>${Number(c.mileage || 0).toLocaleString('en-GB')} miles</span>
                    <span>Deposit: ${gbp(c.deposit)}</span>
                </div>

                <p>${safe(c.description || 'Contact us for more information about this vehicle.')}</p>

                <p>All details and agreement terms are subject to confirmation.</p>

                <a class="btn btn-gold"
                   target="_blank"
                   rel="noopener"
                   href="${whatsapp(msg)}">
                    Enquire on WhatsApp
                </a>

            </div>
        </div>
    `;

    function changePhoto(direction) {
        current = (
            current + direction + imgs.length
        ) % imgs.length;

        $('#mainDialogImage').src = imgs[current];

        $('#galleryCounter').textContent =
            `${current + 1} / ${imgs.length}`;
    }

    if (imgs.length > 1) {
        $('#prevPhoto').onclick = () => changePhoto(-1);
        $('#nextPhoto').onclick = () => changePhoto(1);

        const gallery = $('#vehicleGallery');

        let startX = 0;
        let startY = 0;

        gallery.addEventListener('touchstart', e => {
            startX = e.changedTouches[0].screenX;
            startY = e.changedTouches[0].screenY;
        }, { passive: true });

        gallery.addEventListener('touchend', e => {
            const diffX =
                startX - e.changedTouches[0].screenX;

            const diffY =
                startY - e.changedTouches[0].screenY;

            if (
                Math.abs(diffX) > 45 &&
                Math.abs(diffX) > Math.abs(diffY)
            ) {
                changePhoto(diffX > 0 ? 1 : -1);
            }
        }, { passive: true });

        gallery.onkeydown = e => {
            if (e.key === 'ArrowRight') changePhoto(1);
            if (e.key === 'ArrowLeft') changePhoto(-1);
        };
    }

    $('#carDialog').showModal();
}