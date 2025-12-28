const API_URL = "http://localhost:5000";

const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const descriptionInput = document.getElementById("description");
const expenseForm = document.getElementById("expense-form");
const expensesList = document.getElementById("expenses-list");
const totalExpenseElem = document.getElementById("total-expense");
const limitAlert = document.getElementById("limit-alert");
const expenseLimitInput = document.getElementById("expense-limit");
const searchInput = document.getElementById("search"); 
const categoryFilter = document.getElementById("category-filter");

let expenseLimit = parseFloat(expenseLimitInput.value);
let expenses = []; 

// Add Expense
expenseForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const amount = parseFloat(amountInput.value);
  const category = categoryInput.value;
  const description = descriptionInput.value || "No description";

  if (!amount || isNaN(amount)) {
    alert("Please enter a valid amount.");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/expenses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, category, description }),
    });

    if (response.ok) {
      alert("Expense saved successfully!");
      resetForm();
      fetchExpenses(); 
    } else {
      throw new Error("Failed to add expense.");
    }
  } catch (error) {
    console.error("Error:", error);
    alert("Error saving expense. Please try again.");
  }
});

async function fetchExpenses() {
  try {
    const response = await fetch(`${API_URL}/expenses`);
    if (response.ok) {
      expenses = await response.json();
      displayExpenses(expenses);
      updateTotalExpense(expenses);
    } else {
      console.error("Fetch failed:", response.status, response.statusText);
      throw new Error("Failed to fetch expenses.");
    }
  } catch (error) {
    console.error("Error:", error);
    alert(`Error fetching expenses: ${error.message}`);
  }
}


// Display Expenses in the list
function displayExpenses(expenses) {
  expensesList.innerHTML = "";

  if (expenses.length === 0) {
    expensesList.innerHTML = "<p>No expenses logged yet.</p>";
    return;
  }

  expenses.forEach((expense) => {
    const expenseItem = document.createElement("div");
    expenseItem.classList.add("expense-item");
    expenseItem.setAttribute("data-id", expense.id);

    const formattedAmount = `₱${parseFloat(expense.amount).toFixed(2)}`;

    expenseItem.innerHTML = `
      <span>${expense.date}</span>
      <span>${expense.category}</span>
      <span>${formattedAmount}</span>
      <span>${expense.description}</span>
    `;
    
    expensesList.appendChild(expenseItem);
  });
}

// Update Total Expense
function updateTotalExpense(expenses) {
  const total = expenses.reduce((sum, expense) => sum + (parseFloat(expense.amount) || 0), 0);
  totalExpenseElem.textContent = `₱${total.toFixed(2)}`;
  checkExpenseLimit(total);
}

// Check if the total expenses exceed the set limit
function checkExpenseLimit(total) {
  if (total > expenseLimit) {
    limitAlert.style.display = "block"; 
  } else {
    limitAlert.style.display = "none"; 
  }
}

// Reset form fields
function resetForm() {
  amountInput.value = "";
  descriptionInput.value = "";
  categoryInput.value = "Food"; 
}

// Fetch expenses when the page loads
window.addEventListener("load", fetchExpenses);

// Update expense limit when the user changes it
expenseLimitInput.addEventListener("change", (e) => {
  expenseLimit = parseFloat(e.target.value);
  fetchExpenses(); 
});

// Search functionality
searchInput.addEventListener("input", () => {
  const searchTerm = searchInput.value.toLowerCase();
  const filteredExpenses = expenses.filter(expense => 
    expense.description.toLowerCase().includes(searchTerm) || 
    expense.category.toLowerCase().includes(searchTerm)
  );
  displayExpenses(filteredExpenses);
});

// Category filter functionality
categoryFilter.addEventListener("change", () => {
  const filterCategory = categoryFilter.value;
  const filteredExpenses = expenses.filter(expense => 
    filterCategory === "all" || expense.category === filterCategory
  );
  displayExpenses(filteredExpenses);
});