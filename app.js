const PRODUCTS = {
  brasil: { name: "Camisa do Brasil", price: 6 },
  portugal: { name: "Camisa de Portugal", price: 6 }
};

function getCart() {
  return JSON.parse(localStorage.getItem("cart") || "[]");
}

function setCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function addToCart(id) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);

  if (item) {
    item.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }

  setCart(cart);
  renderCart();
}

function renderCart() {
  const cart = getCart();
  const cartDiv = document.getElementById("cart");
  cartDiv.innerHTML = "";

  let total = 0;

  cart.forEach(item => {
    const product = PRODUCTS[item.id];
    const subtotal = product.price * item.qty;
    total += subtotal;

    cartDiv.innerHTML += `
      <p>${product.name} x${item.qty} = R$ ${subtotal.toFixed(2)}</p>
    `;
  });

  document.getElementById("total").innerText = total.toFixed(2);
}

renderCart();
