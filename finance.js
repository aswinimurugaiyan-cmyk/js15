const form = document.getElementById("expenseForm");
const list = document.getElementById("expenseList");
const totalEl = document.getElementById("totalExpenses");
const filterSelect = document.getElementById("filterCategory");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

// 💾 Save to localStorage
function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
  renderExpenses();
}

// 💰 Calculate total
function updateTotal() {
  const filtered = getFilteredExpenses();
  const total = filtered.reduce((sum, e) => sum + Number(e.amount), 0);
  totalEl.textContent = `Total: ₹${total}`;
}

// 🧮 Filter by category
function getFilteredExpenses() {
  const filter = sessionStorage.getItem("filter") || "All";
  return filter === "All" ? expenses : expenses.filter(e => e.category === filter);
}

// 📝 Render all expenses
function renderExpenses() {
  const filtered = getFilteredExpenses();
  list.innerHTML = "";

  filtered.forEach(exp => {
    const div = document.createElement("div");
    div.className = "expense-item";
    div.dataset.id = exp.id;
    div.innerHTML = `
      <div class="expense-info">
        <strong>₹${exp.amount}</strong> - ${exp.category}<br>
        <small>${exp.date}</small><br>
        <em>${exp.notes || ""}</em>
      </div>
      <div class="actions">
        <button class="edit-btn">Edit</button>
        <button class="delete-btn">Delete</button>
      </div>
    `;
    list.appendChild(div);
  });

  updateTotal();
}

// ➕ Add expense
form.addEventListener("submit", e => {
  e.preventDefault();
  const amount = +document.getElementById("amount").value;
  const category = document.getElementById("category").value;
  const date = document.getElementById("date").value;
  const notes = document.getElementById("notes").value;

  if (!amount || !category || !date) {
    alert("⚠ Please fill required fields.");
    return;
  }

  const expense = { id: Date.now(), amount, category, date, notes };
  expenses.push(expense);
  saveExpenses();
  form.reset();
});

// 🎛️ Filter change
filterSelect.addEventListener("change", () => {
  sessionStorage.setItem("filter", filterSelect.value);
  renderExpenses();
});

// ⌨️ Press Enter to submit quickly
form.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    e.preventDefault();
    form.dispatchEvent(new Event("submit"));
  }
});

// 🧱 Event Delegation — Edit/Delete
list.addEventListener("click", e => {
  const item = e.target.closest(".expense-item");
  if (!item) return;
  const id = +item.dataset.id;
  const exp = expenses.find(e => e.id === id);

  // 🗑 Delete
  if (e.target.classList.contains("delete-btn")) {
    expenses = expenses.filter(e => e.id !== id);
    saveExpenses();
  }

  // ✏ Edit
  if (e.target.classList.contains("edit-btn")) {
    const info = item.querySelector(".expense-info");
    info.classList.add("inline-edit");
    info.innerHTML = `
      <input type="number" value="${exp.amount}" id="editAmount">
      <input type="text" value="${exp.category}" id="editCategory">
      <input type="date" value="${exp.date}" id="editDate">
      <input type="text" value="${exp.notes}" id="editNotes" placeholder="Notes">
      <button class="btn save-btn">Save</button>
    `;
  }

  // 💾 Save after editing
  if (e.target.classList.contains("save-btn")) {
    const edited = {
      amount: +item.querySelector("#editAmount").value,
      category: item.querySelector("#editCategory").value,
      date: item.querySelector("#editDate").value,
      notes: item.querySelector("#editNotes").value
    };

    if (!edited.amount || !edited.category || !edited.date) {
      alert("⚠ Fill all required fields!");
      return;
    }

    Object.assign(exp, edited);
    saveExpenses();
  }
});

// 🪄 Live total update on input
form.addEventListener("input", () => updateTotal());

// ♻ Load everything
window.addEventListener("load", () => {
  const savedFilter = sessionStorage.getItem("filter") || "All";
  filterSelect.value = savedFilter;
  renderExpenses();
});
