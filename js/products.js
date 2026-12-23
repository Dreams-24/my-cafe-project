document.addEventListener('DOMContentLoaded', async () => {
  const { get, post, getUser, showToast } = window.CafeAPI;

  const confirmModalEl = document.getElementById('productConfirmModal');
  const confirmModal = confirmModalEl ? bootstrap.Modal.getOrCreateInstance(confirmModalEl) : null;
  const confirmTitle = document.getElementById('productConfirmTitle');
  const confirmImg = document.getElementById('productConfirmImg');
  const confirmName = document.getElementById('productConfirmName');
  const confirmRate = document.getElementById('productConfirmRate');
  const loungeDurationBox = document.getElementById('loungeDurationBox');
  const durationMinusBtn = document.getElementById('durationMinusBtn');
  const durationPlusBtn = document.getElementById('durationPlusBtn');
  const durationValueLabel = document.getElementById('durationValueLabel');
  const confirmTotal = document.getElementById('productConfirmTotal');
  const paymentConfirmBox = document.getElementById('productPaymentConfirmBox');
  const payBtn = document.getElementById('productPayBtn');
  const paymentReceipt = document.getElementById('productPaymentReceipt');
  const backBtn = document.getElementById('productBackBtn');

  let activeSelection = null;

  function formatMoney(amount) {
    const rounded = Math.round(amount * 100) / 100;
    return Number.isInteger(rounded) ? `$${rounded}` : `$${rounded.toFixed(2)}`;
  }

  function formatHours(hours) {
    return hours === 1 ? '1 hr' : `${hours} hrs`;
  }

  function updateDurationAndTotal() {
    if (!activeSelection) return;
    if (activeSelection.category === 'lounge') {
      const total = activeSelection.hourlyRate * activeSelection.hours;
      activeSelection.computedTotal = Math.round(total * 100) / 100;
      durationValueLabel.textContent = formatHours(activeSelection.hours);
      durationMinusBtn.disabled = activeSelection.hours <= 0.5;
      durationPlusBtn.disabled = activeSelection.hours >= 12;
      confirmTotal.textContent = formatMoney(activeSelection.computedTotal);
    } else {
      activeSelection.computedTotal = activeSelection.basePrice;
      confirmTotal.textContent = formatMoney(activeSelection.computedTotal);
    }
  }

  function openConfirmation(item, sourceModalId) {
    const basePrice = Number(item.price) || 0;
    const baseHours = Number(item.hours) || 1;
    activeSelection = {
      id: item.id || null,
      category: item.category,
      name: item.name,
      image: item.image,
      basePrice,
      baseHours,
      hourlyRate: basePrice / baseHours,
      hours: baseHours,
      computedTotal: basePrice,
      sourceModalId,
    };

    confirmTitle.textContent =
      item.category === 'lounge' ? 'Reserve Reading Lounge' : 'Confirm Order';
    confirmImg.src = item.image;
    confirmImg.alt = item.name;
    confirmName.textContent = item.name;

    if (item.category === 'lounge') {
      confirmRate.textContent = `Rate: ${formatMoney(activeSelection.hourlyRate)} / hr`;
      loungeDurationBox.classList.remove('d-none');
    } else {
      confirmRate.textContent = `Unit Price: ${formatMoney(basePrice)}`;
      loungeDurationBox.classList.add('d-none');
    }

    paymentConfirmBox.classList.remove('d-none');
    paymentReceipt.classList.add('d-none');
    paymentReceipt.textContent = '';
    payBtn.disabled = false;
    payBtn.textContent = 'Pay';

    updateDurationAndTotal();

    const sourceModalEl = document.getElementById(sourceModalId);
    if (sourceModalEl) {
      bootstrap.Modal.getInstance(sourceModalEl)?.hide();
    }
    confirmModal?.show();
  }

  function bindButtons(scope = document) {
    scope.querySelectorAll('.product-select-btn').forEach((btn) => {
      if (btn.dataset.bound === '1') return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        const modalEl = btn.closest('.modal');
        openConfirmation(
          {
            id: btn.dataset.id,
            category: btn.dataset.category,
            name: btn.dataset.name,
            price: btn.dataset.price,
            hours: btn.dataset.hours,
            image: btn.dataset.image,
          },
          modalEl?.id
        );
      });
    });
  }

  bindButtons();

  durationMinusBtn?.addEventListener('click', () => {
    if (!activeSelection || activeSelection.category !== 'lounge') return;
    if (activeSelection.hours > 0.5) {
      activeSelection.hours = Math.round((activeSelection.hours - 0.5) * 10) / 10;
      updateDurationAndTotal();
    }
  });

  durationPlusBtn?.addEventListener('click', () => {
    if (!activeSelection || activeSelection.category !== 'lounge') return;
    if (activeSelection.hours < 12) {
      activeSelection.hours = Math.round((activeSelection.hours + 0.5) * 10) / 10;
      updateDurationAndTotal();
    }
  });

  backBtn?.addEventListener('click', () => {
    confirmModal?.hide();
    if (activeSelection?.sourceModalId) {
      const srcEl = document.getElementById(activeSelection.sourceModalId);
      if (srcEl) bootstrap.Modal.getOrCreateInstance(srcEl).show();
    }
  });

  payBtn?.addEventListener('click', async () => {
    if (!activeSelection) return;
    const user = getUser();
    const total = activeSelection.computedTotal;

    payBtn.disabled = true;
    payBtn.textContent = 'Processing...';

    let savedRemotely = false;
    try {
      if (activeSelection.category === 'lounge') {
        await post('/reservations', {
          ...(activeSelection.id ? { product: activeSelection.id } : {}),
          customerName: user?.name || 'Guest',
          email: user?.email || 'guest@divergentcafe.local',
          date: new Date().toISOString(),
          duration: formatHours(activeSelection.hours),
          price: total,
        });
      } else {
        await post('/orders', {
          items: [
            {
              name: activeSelection.name,
              category: activeSelection.category,
              price: total,
            },
          ],
          total,
          customerName: user?.name || 'Guest',
          user: user?._id,
        });
      }
      savedRemotely = true;
    } catch {
      // Fall back to local confirmation if backend API isn't running
    }

    paymentConfirmBox.classList.add('d-none');
    paymentReceipt.classList.remove('d-none');
    paymentReceipt.innerHTML =
      activeSelection.category === 'lounge'
        ? `<strong>Reservation confirmed!</strong> Reserved <strong>${activeSelection.name}</strong> for <strong>${formatHours(activeSelection.hours)}</strong> — Paid <strong>${formatMoney(total)}</strong>${savedRemotely ? ' (Saved to server).' : '.'}`
        : `<strong>Payment confirmed!</strong> Ordered <strong>${activeSelection.name}</strong> — Paid <strong>${formatMoney(total)}</strong>${savedRemotely ? ' (Saved to server).' : '.'}`;

    showToast(`Payment of ${formatMoney(total)} confirmed!`, 'success');
    payBtn.disabled = false;
    payBtn.textContent = 'Pay';
  });

  // Optionally sync products from backend if running, keeping 4 items per slide
  const categories = [
    { key: 'lounge', modalId: 'readingLounge', carouselId: 'readingLoungeCarousel' },
    { key: 'drink', modalId: 'Drink', carouselId: 'DrinkCarousel' },
    { key: 'snack', modalId: 'Snack', carouselId: 'SnackCarousel' },
  ];

  try {
    const res = await get('/products');
    const products = res.data;
    if (Array.isArray(products) && products.length) {
      categories.forEach(({ key, modalId, carouselId }) => {
        const items = products.filter((p) => p.category === key);
        if (!items.length) return;

        const modal = document.getElementById(modalId);
        const carousel = modal?.querySelector(`#${carouselId}`);
        const carouselInner = carousel?.querySelector('.carousel-inner');
        if (!carouselInner) return;

        const pages = [];
        for (let i = 0; i < items.length; i += 4) {
          pages.push(items.slice(i, i + 4));
        }

        carouselInner.innerHTML = pages
          .map(
            (page, idx) => `
          <div class="carousel-item ${idx === 0 ? 'active' : ''}">
            <div class="d-flex flex-wrap justify-content-around gap-3">
              ${page
                .map((p) => {
                  const label = p.priceLabel || `$${p.price}`;
                  const hoursMatch = String(label).match(/(\d+(?:\.\d+)?|1½)\s*hr/i);
                  const hours = hoursMatch ? (hoursMatch[1] === '1½' ? 1.5 : Number(hoursMatch[1])) : 1;
                  return `
                <div style="display: flex; flex-direction: column;">
                  <img style="height: 200px; width: 150px; border-radius: 24px; object-fit: cover;" src="${p.image}" alt="${p.name}">
                  <button type="button" class="btn btn-primary m-2 product-select-btn" style="border-radius:20px;"
                    data-id="${p._id}" data-category="${key}" data-name="${p.name}" data-price="${p.price}" data-hours="${hours}" data-image="${p.image}">
                    ${label}
                  </button>
                </div>`;
                })
                .join('')}
            </div>
          </div>`
          )
          .join('');

        const indicators = carousel.querySelector('.carousel-indicators');
        if (indicators) {
          indicators.innerHTML = pages
            .map(
              (_, idx) => `
            <button type="button" data-bs-target="#${carouselId}" data-bs-slide-to="${idx}"
              ${idx === 0 ? 'class="active" aria-current="true"' : ''} aria-label="Slide ${idx + 1}"></button>`
            )
            .join('');
        }

        bindButtons(carouselInner);
      });
    }
  } catch {
    // Keep static HTML carousel items if backend API is offline
  }
});
