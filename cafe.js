
// =====================================
// AMD CAFE - SYSTEM
// Customer & Order Management
// =====================================

// رمز عبور مدیر
// برای تغییر رمز، مقدار زیر را عوض کن.
const ADMIN_PASSWORD = "AMD123";

// نام محل ذخیره اطلاعات
const CUSTOMER_KEY = "amd_customers";
const ORDER_KEY = "amd_orders";

// خواندن اطلاعات ذخیره شده
function getData(key) {
    return JSON.parse(localStorage.getItem(key) || "[]");
}

// ذخیره اطلاعات
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// ساخت شناسه
function createID() {
    return Date.now().toString() + Math.floor(Math.random() * 1000);
}

// =====================================
// ثبت نام مشتری
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("registerForm");

    if (registerForm) {

        registerForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const customer = {
                id: createID(),
                firstName: document.getElementById("firstName").value.trim(),
                lastName: document.getElementById("lastName").value.trim(),
                phone: document.getElementById("phone").value.trim(),
                email: document.getElementById("email").value.trim(),
                password: document.getElementById("password").value,
                date: new Date().toLocaleString("fa-IR")
            };

            if (!customer.firstName || !customer.lastName ||
                !customer.phone || !customer.password) {
                alert("لطفاً تمام فیلدهای ضروری را پر کنید.");
                return;
            }

            if (customer.password !== document.getElementById("confirmPassword").value) {
                alert("رمز عبور و تکرار آن یکسان نیستند.");
                return;
            }

            const customers = getData(CUSTOMER_KEY);

            const duplicate = customers.some(function (item) {
                return item.phone === customer.phone;
            });

            if (duplicate) {
                alert("این شماره تلفن قبلاً ثبت شده است.");
                return;
            }

            customers.push(customer);
            saveData(CUSTOMER_KEY, customers);

            alert("ثبت نام شما با موفقیت انجام شد.");

            registerForm.reset();
        });
    }

    // =====================================
    // ثبت سفارش
    // =====================================

    const orderForm = document.getElementById("orderForm");

    if (orderForm) {

        orderForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const order = {
                id: createID(),
                customerName: document.getElementById("orderName").value.trim(),
                phone: document.getElementById("orderPhone").value.trim(),
                drink: document.getElementById("drink").value,
                quantity: Number(document.getElementById("quantity").value),
                type: document.getElementById("orderType").value,
                description: document.getElementById("description").value.trim(),
                status: "در انتظار",
                date: new Date().toLocaleString("fa-IR")
            };

            if (!order.customerName || !order.phone || !order.drink) {
                alert("لطفاً اطلاعات سفارش را کامل کنید.");
                return;
            }

            if (!Number.isInteger(order.quantity) ||
                order.quantity < 1 || order.quantity > 20) {
                alert("تعداد سفارش باید بین ۱ تا ۲۰ باشد.");
                return;
            }

            const orders = getData(ORDER_KEY);

            orders.push(order);
            saveData(ORDER_KEY, orders);

            alert("سفارش شما با موفقیت ثبت شد.");

            orderForm.reset();
        });
    }

    // =====================================
    // پنل مدیریت
    // =====================================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const password = document.getElementById("adminPassword").value;

            if (password === ADMIN_PASSWORD) {

                sessionStorage.setItem("amd_admin", "true");

                showAdminPanel();

            } else {
                alert("رمز عبور اشتباه است.");
            }
        });
    }

    if (document.getElementById("adminPanel")) {

        if (sessionStorage.getItem("amd_admin") === "true") {
            showAdminPanel();
        }
    }
});

// =====================================
// نمایش پنل مدیریت
// =====================================

function showAdminPanel() {

    document.getElementById("loginBox").style.display = "none";
    document.getElementById("adminPanel").style.display = "block";

    showCustomers();
    showOrders();
}

// =====================================
// نمایش مشتریان
// =====================================

function showCustomers() {

    const customers = getData(CUSTOMER_KEY);
    const table = document.getElementById("customerTable");

    table.replaceChildren();

    customers.forEach(function (customer) {

        const row = document.createElement("tr");

        [
            customer.firstName + " " + customer.lastName,
            customer.phone,
            customer.email || "ثبت نشده",
            customer.date
        ].forEach(function (value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "حذف";
        deleteButton.className = "deleteButton";

        deleteButton.addEventListener("click", function () {
            deleteCustomer(customer.id);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        table.appendChild(row);
    });

    document.getElementById("customerCount").textContent = customers.length;
}

// حذف مشتری
function deleteCustomer(id) {

    if (!confirm("آیا از حذف این مشتری مطمئن هستید؟")) return;

    const customers = getData(CUSTOMER_KEY);
    const updated = customers.filter(item => item.id !== id);

    saveData(CUSTOMER_KEY, updated);
    showCustomers();
}

// =====================================
// نمایش سفارش ها
// =====================================

function showOrders() {

    const orders = getData(ORDER_KEY);
    const table = document.getElementById("orderTable");

    table.replaceChildren();

    orders.forEach(function (order) {

        const row = document.createElement("tr");

        [
            order.customerName,
            order.phone,
            order.drink,
            order.quantity,
            order.type,
            order.status,
            order.date
        ].forEach(function (value) {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        const statusSelect = document.createElement("select");

        ["در انتظار", "در حال آماده سازی", "آماده شده", "تحویل شده"]
            .forEach(function (status) {

                const option = document.createElement("option");
                option.value = status;
                option.textContent = status;

                if (status === order.status) {
                    option.selected = true;
                }

                statusSelect.appendChild(option);
            });

        statusSelect.addEventListener("change", function () {
            updateOrderStatus(order.id, statusSelect.value);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "حذف";
        deleteButton.className = "deleteButton";

        deleteButton.addEventListener("click", function () {
            deleteOrder(order.id);
        });

        actionCell.appendChild(statusSelect);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        table.appendChild(row);
    });

    document.getElementById("orderCount").textContent = orders.length;
}

// تغییر وضعیت سفارش
function updateOrderStatus(id, status) {

    const orders = getData(ORDER_KEY);

    const updated = orders.map(function (order) {

        if (order.id === id) {
            order.status = status;
        }

        return order;
    });

    saveData(ORDER_KEY, updated);
    showOrders();
}

// حذف سفارش
function deleteOrder(id) {

    if (!confirm("آیا از حذف این سفارش مطمئن هستید؟")) return;

    const orders = getData(ORDER_KEY);
    const updated = orders.filter(item => item.id !== id);

    saveData(ORDER_KEY, updated);
    showOrders();
}

// =====================================
// خروج از پنل
// =====================================

function adminLogout() {

    sessionStorage.removeItem("amd_admin");
    location.reload();
}
