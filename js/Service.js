document.addEventListener('DOMContentLoaded', function () {
    const orderModalEl = document.getElementById('order');
    const totalDiv = document.getElementById('totalAmount');
    const summaryDiv = document.getElementById('orderSummaryText');
    const confirmBox = document.getElementById('paymentConfirmBox');
    const confirmPayBtn = document.getElementById('confirmPayBtn');

    function getSelectedItems() {
        const checkboxes = document.querySelectorAll('#order input[type="checkbox"]:checked');
        return Array.from(checkboxes).map(function (cb) {
            const row = cb.closest('.order-item-row') || cb.closest('p');
            const card = cb.closest('.order-category-card') || cb.closest('.col-12');
            const category = card?.querySelector('h5')?.textContent.trim().toLowerCase() || 'menu';
            const nameEl = row?.querySelector('.order-item-name');
            const rawName = nameEl ? nameEl.textContent.trim() : (row ? row.childNodes[0]?.textContent?.trim() : 'Item');
            return {
                name: rawName || 'Item',
                category: category,
                price: Number(cb.dataset.price) || 0,
            };
        });
    }

    function calculateTotal() {
        const items = getSelectedItems();
        const total = items.reduce(function (sum, item) {
            return sum + item.price;
        }, 0);

        if (totalDiv) {
            totalDiv.textContent = 'Total: $' + total;
        }

        if (summaryDiv) {
            if (items.length === 0) {
                summaryDiv.innerHTML = 'You selected nothing.';
                confirmBox?.classList.add('d-none');
            } else {
                const listHtml = items
                    .map(function (item) {
                        return '<li class="d-flex justify-content-between"><span>' + item.name + '</span><strong>$' + item.price + '</strong></li>';
                    })
                    .join('');
                summaryDiv.innerHTML =
                    '<ul class="list-unstyled mb-2">' + listHtml + '</ul>' +
                    '<div class="border-top pt-2 fw-bold">Your total amount is: $' + total + '</div>';
                confirmBox?.classList.remove('d-none');
            }
        }

        return total;
    }

    window.calculateTotal = calculateTotal;

    confirmPayBtn?.addEventListener('click', async function () {
        const items = getSelectedItems();
        if (items.length === 0) {
            window.CafeAPI?.showToast?.('Please select at least one item first.', 'error');
            return;
        }

        const total = items.reduce(function (sum, item) {
            return sum + item.price;
        }, 0);

        confirmPayBtn.disabled = true;
        confirmPayBtn.textContent = 'Processing...';

        let savedRemotely = false;
        if (window.CafeAPI?.post) {
            try {
                const user = window.CafeAPI.getUser?.();
                await window.CafeAPI.post('/orders', {
                    items: items,
                    total: total,
                    customerName: user?.name || 'Guest',
                    user: user?._id,
                });
                savedRemotely = true;
            } catch {
                // Fall back to local receipt confirmation if the API server is not running
            }
        }

        document.querySelectorAll('#order input[type="checkbox"]').forEach(function (cb) {
            cb.checked = false;
        });
        if (totalDiv) totalDiv.textContent = 'Total: $0';
        confirmBox?.classList.add('d-none');

        if (summaryDiv) {
            summaryDiv.innerHTML =
                '<div class="alert alert-success mb-0">' +
                '<strong>Payment confirmed!</strong> Total paid: <strong>$' + total + '</strong>' +
                (savedRemotely ? ' (Order saved to your account/store).' : '.') +
                '</div>';
        }

        window.CafeAPI?.showToast?.('Payment of $' + total + ' confirmed!', 'success');
        confirmPayBtn.disabled = false;
        confirmPayBtn.textContent = 'Pay';
    });

    orderModalEl?.addEventListener('show.bs.modal', function () {
        calculateTotal();
    });
});
