/* ===============================
   Empowering the Nation - script.js
   - Fee Calculator (VAT + discounts)
   - Form validation (Enquiry + Contact)
   - Small UX helpers
   =============================== */

// ---------- Helpers ----------
const RANDS = (n) => "R " + n.toFixed(2);
const VAT_RATE = 0.15; // 15% VAT

// Simple email check (good enough for client-side validation)
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).toLowerCase());
}

// Show a message in a target element
function showMessage(target, text, type = "info") {
  if (!target) return;
  target.textContent = text;
  target.className = ""; // reset classes
  target.classList.add("msg", type); // e.g., .msg.success / .msg.error
}

// ---------- 1) Fee Calculator ----------
function initFeeCalculator() {
  const form = document.getElementById("feeForm");
  if (!form) return; // not on this page

  // Map your course codes/names to base prices (edit as you like)
  const coursePrices = {
    "Cooking & Nutrition": 850,
    "Housekeeping & Cleaning": 700,
    "Childcare & First Aid": 1200,
    "Gardening & Landscaping": 950
  };

  // Populate dropdown (if it's empty)
  const courseSelect = document.getElementById("course");
  if (courseSelect && courseSelect.options.length <= 1) {
    Object.keys(coursePrices).forEach(name => {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = `${name} (${RANDS(coursePrices[name])})`;
      courseSelect.appendChild(opt);
    });
  }

  const qtyInput = document.getElementById("qty");
  const discountSelect = document.getElementById("discount");
  const result = document.getElementById("calcResult");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const courseName = courseSelect.value;
    const qty = parseInt(qtyInput.value, 10);
    const discountPct = parseFloat(discountSelect.value); // e.g., 0, 0.05, 0.1

    
    if (!courseName || !coursePrices[courseName]) {
      showMessage(result, "Please select a course.", "error");
      return;
    }
    if (isNaN(qty) || qty <= 0) {
      showMessage(result, "Please enter a valid quantity (1 or more).", "error");
      return;
    }


    const unitPrice = coursePrices[courseName];
    const subtotal = unitPrice * qty;
    const discountAmount = subtotal * discountPct;
    const afterDiscount = subtotal - discountAmount;
    const vat = afterDiscount * VAT_RATE;
    const total = afterDiscount + vat;

    // Output
    result.innerHTML = `
      <div class="box" style="text-align:left">
        <h3>Fee Breakdown</h3>
        <p><strong>Course:</strong> ${courseName}</p>
        <p><strong>Quantity:</strong> ${qty}</p>
        <p><strong>Unit Price:</strong> ${RANDS(unitPrice)}</p>
        <p><strong>Subtotal:</strong> ${RANDS(subtotal)}</p>
        <p><strong>Discount (${(discountPct*100).toFixed(0)}%):</strong> -${RANDS(discountAmount)}</p>
        <p><strong>After Discount:</strong> ${RANDS(afterDiscount)}</p>
        <p><strong>VAT (15%):</strong> ${RANDS(vat)}</p>
        <hr>
        <p style="font-size:1.1rem"><strong>Total to Pay:</strong> ${RANDS(total)}</p>
      </div>
    `;
    result.className = ""; // clear msg styles if any
  });
}

// ---------- 2) Enquiry & Contact Form Validation ----------
function initFormValidation(formId, outputId, options = {}) {
  const form = document.getElementById(formId);
  if (!form) return;

  const out = document.getElementById(outputId);

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    // Grab fields by name (make sure your HTML uses these names/ids)
    const name = form.querySelector("[name='name']");
    const email = form.querySelector("[name='email']");
    const phone = form.querySelector("[name='phone']"); // optional
    const type = form.querySelector("[name='type']");   // optional (contact form)
    const message = form.querySelector("[name='message']");

    
    if (!name || name.value.trim().length < 2) {
      showMessage(out, "Please enter your full name (at least 2 characters).", "error");
      return;
    }
    if (!email || !isValidEmail(email.value)) {
      showMessage(out, "Please enter a valid email address.", "error");
      return;
    }
    if (!message || message.value.trim().length < 10) {
      showMessage(out, "Your message should be at least 10 characters long.", "error");
      return;
    }

    
    const subject = options.subject || "Website Enquiry";
    const bodyLines = [
      `Name: ${name.value}`,
      `Email: ${email.value}`,
      phone ? `Phone: ${phone.value}` : null,
      type ? `Type: ${type.value}` : null,
      `Message: ${message.value}`
    ].filter(Boolean);

    const mailtoHref = `mailto:info@empoweringnation.co.za?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

    
    out.innerHTML = `
      <div class="box" style="text-align:left">
        <h3>Thanks, ${name.value.split(" ")[0]}!</h3>
        <p>Your message looks good. Click “Send Email” to open your mail app with the details pre-filled.</p>
        <p><a href="${mailtoHref}">Send Email</a></p>
      </div>
    `;
    out.className = "";
    form.reset();
  });
}


function highlightActiveNav() {
  const links = document.querySelectorAll("nav a[href]");
  const path = location.pathname.split("/").pop() || "index.html";
  links.forEach(a => {
    const isActive = a.getAttribute("href") === path;
    a.classList.toggle("active", isActive);
  });
}


document.addEventListener("DOMContentLoaded", () => {
  initFeeCalculator();
  initFormValidation("enquiryForm", "enquiryOutput", { subject: "Enquiry from Empowering the Nation website" });
  initFormValidation("contactForm", "contactOutput", { subject: "Contact message from Empowering the Nation website" });
  highlightActiveNav();
});