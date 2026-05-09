const menuItems = [
  {
    id: "burger-artesanal",
    name: "Burger artesanal",
    description: "Pao brioche, blend da casa, queijo, tomate assado e molho verde.",
    price: 32.9,
    category: "principais",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "risoto-cogumelos",
    name: "Risoto de cogumelos",
    description: "Arroz cremoso com cogumelos salteados, parmesao e azeite de ervas.",
    price: 44.0,
    category: "principais",
    image: "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "salada-tropical",
    name: "Salada tropical",
    description: "Folhas frescas, manga, castanhas, queijo branco e vinagrete citrico.",
    price: 26.5,
    category: "principais",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "suco-verde",
    name: "Suco verde",
    description: "Abacaxi, couve, hortela e limao batidos na hora.",
    price: 12.0,
    category: "bebidas",
    image: "https://images.unsplash.com/photo-1622597467836-f3285f2131b8?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "cha-gelado",
    name: "Cha gelado da casa",
    description: "Cha preto com pessego, laranja e gelo cristalino.",
    price: 10.5,
    category: "bebidas",
    image: "https://images.unsplash.com/photo-1499638673689-79a0b5115d87?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "brownie",
    name: "Brownie com creme",
    description: "Brownie intenso de chocolate com creme fresco e calda quente.",
    price: 18.9,
    category: "sobremesas",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
  },
];

const pixKey = "pix@bistrodavila.com.br";
const deliveryFee = 6;
const cart = new Map();

const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const menuList = document.querySelector("#menuList");
const template = document.querySelector("#menuItemTemplate");
const tabs = document.querySelectorAll(".tab");
const checkoutPanel = document.querySelector("#checkoutPanel");
const overlay = document.querySelector("#overlay");
const openCartTop = document.querySelector("#openCartTop");
const openCartBar = document.querySelector("#openCartBar");
const closeCheckout = document.querySelector("#closeCheckout");
const cartItems = document.querySelector("#cartItems");
const topCartCount = document.querySelector("#topCartCount");
const cartQuantity = document.querySelector("#cartQuantity");
const cartTotal = document.querySelector("#cartTotal");
const summarySubtotal = document.querySelector("#summarySubtotal");
const summaryFee = document.querySelector("#summaryFee");
const summaryTotal = document.querySelector("#summaryTotal");
const deliveryMode = document.querySelector("#deliveryMode");
const addressField = document.querySelector("#addressField");
const customerAddress = document.querySelector("#customerAddress");
const checkoutForm = document.querySelector("#checkoutForm");
const copyPix = document.querySelector("#copyPix");
const orderFeedback = document.querySelector("#orderFeedback");

function formatPrice(value) {
  return currency.format(value);
}

function getCartLines() {
  return [...cart.entries()].map(([id, quantity]) => {
    const item = menuItems.find((menuItem) => menuItem.id === id);
    return { ...item, quantity, lineTotal: item.price * quantity };
  });
}

function getSubtotal() {
  return getCartLines().reduce((total, item) => total + item.lineTotal, 0);
}

function getTotal() {
  const subtotal = getSubtotal();
  const fee = deliveryMode.value === "entrega" && subtotal > 0 ? deliveryFee : 0;
  return subtotal + fee;
}

function renderMenu(category = "todos") {
  menuList.innerHTML = "";
  const filteredItems = category === "todos" ? menuItems : menuItems.filter((item) => item.category === category);

  filteredItems.forEach((item) => {
    const node = template.content.cloneNode(true);
    const card = node.querySelector(".menu-card");
    const image = node.querySelector("img");
    const title = node.querySelector("h2");
    const price = node.querySelector("strong");
    const description = node.querySelector("p");
    const button = node.querySelector(".add-button");

    card.dataset.category = item.category;
    image.src = item.image;
    image.alt = item.name;
    title.textContent = item.name;
    price.textContent = formatPrice(item.price);
    description.textContent = item.description;
    button.addEventListener("click", () => addToCart(item.id));

    menuList.appendChild(node);
  });
}

function addToCart(id) {
  cart.set(id, (cart.get(id) || 0) + 1);
  orderFeedback.textContent = "";
  updateCart();
}

function changeQuantity(id, amount) {
  const nextQuantity = (cart.get(id) || 0) + amount;
  if (nextQuantity <= 0) {
    cart.delete(id);
  } else {
    cart.set(id, nextQuantity);
  }
  updateCart();
}

function updateCartRows(lines) {
  cartItems.innerHTML = "";

  if (!lines.length) {
    const empty = document.createElement("p");
    empty.className = "empty-cart";
    empty.textContent = "Seu carrinho esta vazio.";
    cartItems.appendChild(empty);
    return;
  }

  lines.forEach((item) => {
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <span>${item.quantity} x ${formatPrice(item.price)}</span>
      </div>
      <div class="quantity-control">
        <button class="quantity-button" type="button" aria-label="Remover ${item.name}">-</button>
        <strong>${item.quantity}</strong>
        <button class="quantity-button" type="button" aria-label="Adicionar ${item.name}">+</button>
      </div>
    `;

    const [decreaseButton, increaseButton] = row.querySelectorAll(".quantity-button");
    decreaseButton.addEventListener("click", () => changeQuantity(item.id, -1));
    increaseButton.addEventListener("click", () => changeQuantity(item.id, 1));
    cartItems.appendChild(row);
  });
}

function updateCart() {
  const lines = getCartLines();
  const itemCount = lines.reduce((total, item) => total + item.quantity, 0);
  const subtotal = getSubtotal();
  const fee = deliveryMode.value === "entrega" && subtotal > 0 ? deliveryFee : 0;
  const total = subtotal + fee;

  topCartCount.textContent = itemCount;
  cartQuantity.textContent = itemCount === 1 ? "1 item" : `${itemCount} itens`;
  cartTotal.textContent = formatPrice(total);
  summarySubtotal.textContent = formatPrice(subtotal);
  summaryFee.textContent = formatPrice(fee);
  summaryTotal.textContent = formatPrice(total);
  openCartBar.hidden = itemCount === 0;
  checkoutForm.querySelector(".primary-button").disabled = itemCount === 0;

  updateCartRows(lines);
}

function openCheckout() {
  checkoutPanel.classList.add("is-open");
  checkoutPanel.setAttribute("aria-hidden", "false");
  overlay.hidden = false;
}

function closeCheckoutPanel() {
  checkoutPanel.classList.remove("is-open");
  checkoutPanel.setAttribute("aria-hidden", "true");
  overlay.hidden = true;
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((currentTab) => currentTab.classList.remove("is-active"));
    tab.classList.add("is-active");
    renderMenu(tab.dataset.category);
  });
});

deliveryMode.addEventListener("change", () => {
  const isDelivery = deliveryMode.value === "entrega";
  addressField.hidden = !isDelivery;
  customerAddress.required = isDelivery;
  updateCart();
});

openCartTop.addEventListener("click", openCheckout);
openCartBar.addEventListener("click", openCheckout);
closeCheckout.addEventListener("click", closeCheckoutPanel);
overlay.addEventListener("click", closeCheckoutPanel);

copyPix.addEventListener("click", async () => {
  await navigator.clipboard?.writeText(pixKey);
  copyPix.textContent = "Chave copiada";
  window.setTimeout(() => {
    copyPix.textContent = "Copiar chave Pix";
  }, 1800);
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (cart.size === 0) return;

  const name = document.querySelector("#customerName").value.trim();
  const total = formatPrice(getTotal());
  orderFeedback.textContent = `Pedido de ${name} recebido. Total ${total}. Aguarde a confirmacao do Pix.`;
  cart.clear();
  updateCart();
});

renderMenu();
updateCart();
