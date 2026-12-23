document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('recipeGrid');
  const modalsContainer = document.getElementById('recipeModals');
  if (!grid || !modalsContainer) return;

  const { get, showToast } = window.CafeAPI;

  try {
    const res = await get('/recipes');
    const recipes = res.data;

    const rows = [];
    for (let i = 0; i < recipes.length; i += 5) {
      rows.push(recipes.slice(i, i + 5));
    }

    grid.innerHTML = rows
      .map(
        (row) => `
      <div class="recipe-grid-row">
        ${row
          .map((r) => {
            const stars = '⭐'.repeat(r.rating);
            return `
          <div class="recipe-card">
            <button type="button" class="btn p-0 border-0" data-bs-toggle="modal" data-bs-target="#recipe-${r.slug}">
              <img src="${r.image}" alt="${r.name}">
            </button>
            <p style="text-align:center;margin:8px;">${stars}</p>
          </div>`;
          })
          .join('')}
      </div>`
      )
      .join('');

    modalsContainer.innerHTML = recipes
      .map(
        (r) => `
      <div class="modal fade" id="recipe-${r.slug}" aria-hidden="true">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">${r.name}</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <h5>Process: <br><span style="font-size:14px;">${r.process.replace(/\n/g, '<br>')}</span></h5><br>
              <p style="font-size:16px;">Ingredients used: <span style="font-size:12px;">${r.ingredients}</span></p>
            </div>
            <div class="modal-footer">
              <button class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
            </div>
          </div>
        </div>
      </div>`
      )
      .join('');
  } catch {
    grid.innerHTML = '<p class="loading-spinner">Unable to load recipes</p>';
    showToast('Unable to load recipes', 'error');
  }
});
