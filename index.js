document.addEventListener("DOMContentLoaded", () => {
  const navbar = document.querySelector(".navbar");

  // NAVBAR SCROLL
  let scrollTicking = false;

  function updateNavbarState() {
    if (!navbar) return;

    navbar.classList.toggle("scrolled", window.scrollY > 50);
    scrollTicking = false;
  }

  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateNavbarState);
      scrollTicking = true;
    }
  }, { passive: true });

  updateNavbarState();

  // SMOOTH SCROLL
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", e => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const target = document.querySelector(targetId);

      if (target) {
        e.preventDefault();
        target.scrollIntoView({
          behavior: "smooth"
        });
      }
    });
  });

  // CLOSE MOBILE NAV AFTER CLICK
  const navLinks = document.querySelectorAll(".nav-link");
  const navMenu = document.querySelector(".navbar-collapse");

  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      if (navMenu && navMenu.classList.contains("show")) {
        const bsCollapse = bootstrap.Collapse.getOrCreateInstance(navMenu);
        bsCollapse.hide();
      }
    });
  });

  // SCROLL ANIMATIONS
  const animatedElements = document.querySelectorAll(
    "section, .category-card, .product-card, .review-card"
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15
    });

    animatedElements.forEach(element => {
      element.classList.add("hidden");
      observer.observe(element);
    });
  } else {
    animatedElements.forEach(element => element.classList.add("show"));
  }

  // PRODUCT FILTERING
  const filterButtons = document.querySelectorAll(".product-filters button");
  const productItems = document.querySelectorAll(".product-item");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");

      const filter = button.dataset.filter;

      productItems.forEach(item => {
        const productColumn = item.closest(".col-md-4");
        const isVisible = filter === "all" || item.classList.contains(filter);

        if (productColumn) {
          productColumn.hidden = !isVisible;
        }
      });
    });
  });

  // PRODUCT MODAL
  const productCards = document.querySelectorAll(".product-card");
  const productModal = document.getElementById("productModal");

  const modalImg = document.getElementById("modalImg");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalPrice = document.getElementById("modalPrice");
  const addToCartBtn = document.getElementById("addToCartBtn");

  let selectedProduct = null;

  function openProductModal(card) {
    selectedProduct = {
      name: card.dataset.name,
      price: Number(card.dataset.price),
      img: card.dataset.img,
      desc: card.dataset.desc
    };

    modalImg.src = selectedProduct.img;
    modalImg.alt = selectedProduct.name;
    modalTitle.textContent = selectedProduct.name;
    modalDesc.textContent = selectedProduct.desc;
    modalPrice.textContent = `$${selectedProduct.price}`;

    const modal = new bootstrap.Modal(productModal);
    modal.show();
  }

  productCards.forEach(card => {
    card.addEventListener("click", () => openProductModal(card));

    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openProductModal(card);
      }
    });
  });

  // CART
  let cart = loadCart();

  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const cartCount = document.getElementById("cartCount");
  const floatingCartCount = document.getElementById("floatingCartCount");

  if (addToCartBtn) {
    addToCartBtn.addEventListener("click", () => {
      if (!selectedProduct) return;

      const existingProduct = cart.find(item => item.name === selectedProduct.name);

      if (existingProduct) {
        existingProduct.quantity++;
      } else {
        cart.push({
          ...selectedProduct,
          quantity: 1
        });
      }

      saveCart();
      updateCart();

      addToCartBtn.textContent = "Added ✓";

      setTimeout(() => {
        addToCartBtn.textContent = "Add to Cart";
      }, 1000);
    });
  }

  function loadCart() {
    try {
      const savedCart = JSON.parse(localStorage.getItem("cart"));
      return Array.isArray(savedCart) ? savedCart : [];
    } catch {
      localStorage.removeItem("cart");
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  function createCartItem(item) {
    const itemWrapper = document.createElement("div");
    itemWrapper.className = "d-flex align-items-center justify-content-between mb-3 cart-item";

    const productInfo = document.createElement("div");
    productInfo.className = "d-flex align-items-center";

    const image = document.createElement("img");
    image.src = item.img;
    image.alt = item.name;
    image.className = "cart-img me-2";
    image.loading = "lazy";
    image.decoding = "async";

    const textWrapper = document.createElement("div");

    const name = document.createElement("strong");
    name.textContent = item.name;

    const price = document.createElement("p");
    price.className = "mb-0";
    price.textContent = `$${item.price} x ${item.quantity}`;

    const removeButton = document.createElement("button");
    removeButton.className = "btn btn-sm btn-danger remove-item";
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove ${item.name} from cart`);

    removeButton.addEventListener("click", () => {
      cart = cart.filter(cartItem => cartItem.name !== item.name);
      saveCart();
      updateCart();
    });

    textWrapper.append(name, price);
    productInfo.append(image, textWrapper);
    itemWrapper.append(productInfo, removeButton);

    return itemWrapper;
  }

  function updateCart() {
    if (!cartItems || !cartTotal || !cartCount) return;

    cartItems.replaceChildren();

    if (cart.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "text-muted";
      emptyMessage.textContent = "Your cart is empty.";
      cartItems.append(emptyMessage);
    }

    let total = 0;
    let count = 0;

    cart.forEach(item => {
      total += item.price * item.quantity;
      count += item.quantity;

      cartItems.append(createCartItem(item));
    });

    cartTotal.textContent = `$${total}`;
    cartCount.textContent = count;

    if (floatingCartCount) {
      floatingCartCount.textContent = count;
    }
  }

  updateCart();

  // NEWSLETTER
  const newsletterForm = document.querySelector(".newsletter-form");

  if (newsletterForm) {
    newsletterForm.addEventListener("submit", e => {
      e.preventDefault();
      alert("Thank you for subscribing! ✨");
      newsletterForm.reset();
    });
  }
});
