document.addEventListener("DOMContentLoaded", () => {
  // NAVBAR SCROLL
  const navbar = document.querySelector(".navbar");

  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  // SMOOTH SCROLL
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", e => {
      const targetId = link.getAttribute("href");

      if (targetId === "#") return;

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
        const bsCollapse = new bootstrap.Collapse(navMenu);
        bsCollapse.hide();
      }
    });
  });

  // SCROLL ANIMATIONS
  const animatedElements = document.querySelectorAll(
    "section, .category-card, .product-card, .review-card"
  );

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
      }
    });
  }, {
    threshold: 0.15
  });

  animatedElements.forEach(element => {
    element.classList.add("hidden");
    observer.observe(element);
  });

  // PRODUCT FILTERING
  const filterButtons = document.querySelectorAll(".product-filters button");
  const productItems = document.querySelectorAll(".product-item");

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      filterButtons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");

      const filter = button.dataset.filter;

      productItems.forEach(item => {
        if (filter === "all" || item.classList.contains(filter)) {
          item.style.display = "block";
        } else {
          item.style.display = "none";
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

  productCards.forEach(card => {
    card.addEventListener("click", () => {
      selectedProduct = {
        name: card.dataset.name,
        price: Number(card.dataset.price),
        img: card.dataset.img,
        desc: card.dataset.desc
      };

      modalImg.src = selectedProduct.img;
      modalTitle.innerText = selectedProduct.name;
      modalDesc.innerText = selectedProduct.desc;
      modalPrice.innerText = `$${selectedProduct.price}`;

      const modal = new bootstrap.Modal(productModal);
      modal.show();
    });
  });

  // CART
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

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

      addToCartBtn.innerText = "Added ✓";

      setTimeout(() => {
        addToCartBtn.innerText = "Add to Cart";
      }, 1000);
    });
  }

  function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  function updateCart() {
    if (!cartItems || !cartTotal || !cartCount) return;

    cartItems.innerHTML = "";

    if (cart.length === 0) {
      cartItems.innerHTML = `<p class="text-muted">Your cart is empty.</p>`;
    }

    let total = 0;
    let count = 0;

    cart.forEach(item => {
      total += item.price * item.quantity;
      count += item.quantity;

      cartItems.innerHTML += `
        <div class="d-flex align-items-center justify-content-between mb-3 cart-item">
          <div class="d-flex align-items-center">
            <img src="${item.img}" alt="${item.name}" class="cart-img me-2">

            <div>
              <strong>${item.name}</strong>
              <p class="mb-0">$${item.price} x ${item.quantity}</p>
            </div>
          </div>

          <button class="btn btn-sm btn-danger remove-item" data-name="${item.name}">
            X
          </button>
        </div>
      `;
    });

    cartTotal.innerText = `$${total}`;
    cartCount.innerText = count;

    if (floatingCartCount) {
      floatingCartCount.innerText = count;
    }

    document.querySelectorAll(".remove-item").forEach(button => {
      button.addEventListener("click", () => {
        const productName = button.dataset.name;

        cart = cart.filter(item => item.name !== productName);

        saveCart();
        updateCart();
      });
    });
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