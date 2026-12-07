// العناصر في الصفحة
const ordersEl = document.getElementById("orders");
const messageEl = document.getElementById("message");
const searchEl = document.getElementById("search");
const sortEl = document.getElementById("sort");

// كل الطلبات بعد ما تنجلب
let allOrders = [];

// تحويل الأرقام والتواريخ لشكل مقروء
function formatAmount(n) {
  return n.toLocaleString("en-US") + " ريال";
}
function formatDate(iso) {
  return new Date(iso).toLocaleDateString("ar-YE", {
    year: "numeric", month: "long", day: "numeric",
  });
}

// حماية: نحول أي نص لنص آمن قبل ما نحطه في الصفحة
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// جلب الطلبات من ملف JSON
async function loadOrders() {
  ordersEl.innerHTML = "";
  messageEl.textContent = "جاري تحميل الطلبات...";

  try {
    const response = await fetch("orders.json");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    allOrders = data.orders;
    messageEl.textContent = "";
    render();
  } catch (error) {
    showError();
  }
}

// رسالة الخطأ مع زر إعادة المحاولة
function showError() {
  ordersEl.innerHTML = "";
  messageEl.innerHTML =
    '<p class="error">صار خطأ أثناء تحميل الطلبات.</p>' +
    '<button id="retry">إعادة المحاولة</button>';
  document.getElementById("retry").addEventListener("click", loadOrders);
}

// بحث + ترتيب
function getVisibleOrders() {
  const query = searchEl.value.trim();

  const filtered = allOrders.filter((order) =>
    order.customer.includes(query)
  );

  const [field, direction] = sortEl.value.split("-");
  filtered.sort((a, b) => {
    const diff =
      field === "date"
        ? new Date(a.created_at) - new Date(b.created_at)
        : a.total - b.total;
    return direction === "asc" ? diff : -diff;
  });

  return filtered;
}

// عرض الطلبات في الصفحة
function render() {
  const orders = getVisibleOrders();

  if (orders.length === 0) {
    ordersEl.innerHTML = "";
    messageEl.textContent = "ما لقينا أي طلب بهذا الاسم.";
    return;
  }

  messageEl.textContent = "";
  ordersEl.innerHTML = orders
    .map(
      (order) => `
      <article class="order">
        <div class="order-top">
          <span class="order-id">${escapeHtml(order.id)}</span>
          <span class="badge ${escapeHtml(order.status)}">${escapeHtml(order.status_ar)}</span>
        </div>
        <h2 class="customer">${escapeHtml(order.customer)}</h2>
        <div class="order-bottom">
          <span>${formatDate(order.created_at)}</span>
          <span class="amount">${formatAmount(order.total)}</span>
        </div>
      </article>`
    )
    .join("");
}

// أي تغيير في البحث أو الترتيب يعيد العرض
searchEl.addEventListener("input", render);
sortEl.addEventListener("change", render);

// نبدأ
loadOrders();