const API = "https://api.escuelajs.co/api/v1/products";

let products = [];
let filtered = [];
let page = 1;
let pageSize = 10;
let sortField = "";
let sortAsc = true;

const modal = new bootstrap.Modal(productModal);
const createModal = new bootstrap.Modal(document.getElementById("createModal"));

fetch(API).then(r => r.json()).then(data => {
  products = data;
  filtered = data;
  render();
});

searchInput.oninput = () => {
  filtered = products.filter(p =>
    p.title.toLowerCase().includes(searchInput.value.toLowerCase())
  );
  page = 1;
  render();
};

pageSizeSelect.onchange = () => {
  pageSize = +pageSizeSelect.value;
  page = 1;
  render();
};

function sortBy(field) {
  sortAsc = sortField === field ? !sortAsc : true;
  sortField = field;

  filtered.sort((a, b) =>
    sortAsc ? a[field] > b[field] : a[field] < b[field]
  );
  render();
}

function render() {
  resultsCount.textContent = filtered.length;
  const start = (page - 1) * pageSize;
  const data = filtered.slice(start, start + pageSize);

  productTable.innerHTML = data.map(p => `
    <tr onclick="openDetail(${p.id})"
        data-bs-toggle="tooltip"
        title="${p.description}">
      <td>${p.id}</td>
      <td>${p.title}</td>
      <td>$${p.price}</td>
      <td>${p.category?.name}</td>
      <td><img src="${p.images[0]}" width="60"></td>
    </tr>
  `).join("");

  pagination.innerHTML = "";
  const total = Math.ceil(filtered.length / pageSize);
  for (let i = 1; i <= total; i++) {
    pagination.innerHTML += `
      <button class="btn btn-sm ${i === page ? 'btn-primary' : 'btn-outline-primary'} mx-1"
        onclick="page=${i};render()">${i}</button>`;
  }

  document.querySelectorAll('[data-bs-toggle="tooltip"]')
    .forEach(el => new bootstrap.Tooltip(el));
}

function openDetail(id) {
  const p = products.find(x => x.id === id);
  pId.value = p.id;
  pTitle.value = p.title;
  pPrice.value = p.price;
  pDesc.value = p.description;
  modal.show();
}

function updateProduct() {
  fetch(`${API}/${pId.value}`, {
    method: "PUT",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      title: pTitle.value,
      price: pPrice.value,
      description: pDesc.value
    })
  }).then(() => {
    alert("Updated (fake API)");
    modal.hide();
  });
}

function openCreateModal() {
  createModal.show();
}

function createProduct() {
  fetch(API, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      title: cTitle.value,
      price: cPrice.value,
      description: cDesc.value,
      categoryId: 1,
      images: ["https://placehold.co/300"]
    })
  }).then(() => {
    alert("Created (fake API)");
    createModal.hide();
  });
}

function exportCSV() {
  const csv = filtered.map(p =>
    `${p.id},"${p.title}",${p.price},"${p.category?.name}"`
  ).join("\n");

  const blob = new Blob(["id,title,price,category\n" + csv]);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "products.csv";
  a.click();
}
