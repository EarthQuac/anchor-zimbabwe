const REVIEWS_ENDPOINT = "https://hlzsyijfgvqrmnkvuljp.supabase.co/functions/v1/reviews";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ZfNUy_TJwGbnQXdVdBQA7w_LS2cGROa";

const form = document.getElementById("review-form");
const status = document.getElementById("review-status");
const text = document.getElementById("review-text");
const count = document.getElementById("review-count");
const submit = document.getElementById("review-submit");

// Smoothly rotate familiar business website examples without changing user input.
const businessWebsiteInput = document.getElementById("review-business-website");
if (businessWebsiteInput) {
  const websiteExamples = [
    "yourbusiness.com",
    "yourbusiness.co.zw",
    "yourbusiness.web.app",
    "yourbusiness.org",
    "yourbusiness.net",
    "yourbusiness.co",
    "yourbusiness.org.zw"
  ];
  const example = document.createElement("span");
  example.className = "review-url-placeholder";
  example.setAttribute("aria-hidden", "true");
  example.textContent = websiteExamples[0];
  businessWebsiteInput.placeholder = "";
  businessWebsiteInput.parentElement.appendChild(example);

  let websiteExampleIndex = 0;
  let rotationTimer;
  const stopRotation = () => window.clearInterval(rotationTimer);
  const startRotation = () => {
    stopRotation();
    if (businessWebsiteInput.value.trim()) return;
    rotationTimer = window.setInterval(() => {
      if (document.activeElement === businessWebsiteInput || businessWebsiteInput.value.trim()) return;
      example.classList.add("is-changing");
      window.setTimeout(() => {
        websiteExampleIndex = (websiteExampleIndex + 1) % websiteExamples.length;
        example.textContent = websiteExamples[websiteExampleIndex];
        example.classList.remove("is-changing");
      }, 220);
    }, 2800);
  };

  businessWebsiteInput.addEventListener("focus", stopRotation);
  businessWebsiteInput.addEventListener("blur", startRotation);
  businessWebsiteInput.addEventListener("input", () => {
    example.hidden = Boolean(businessWebsiteInput.value.trim());
    if (businessWebsiteInput.value.trim()) stopRotation();
    else if (document.activeElement !== businessWebsiteInput) startRotation();
  });
  startRotation();
}

const ratingInputs = document.querySelectorAll('.rating-options input[name="rating"]');
function updateRatingStars() {
  const selectedRating = Number(document.querySelector('.rating-options input[name="rating"]:checked')?.value || 0);
  ratingInputs.forEach(input => {
    const label = input.closest("label");
    label.classList.toggle("is-active", Number(input.value) <= selectedRating);
    label.setAttribute("aria-checked", String(input.checked));
  });
}
ratingInputs.forEach(input => input.addEventListener("change", updateRatingStars));
updateRatingStars();

if (form && status && text && count && submit) {
  text.addEventListener("input", () => {
    count.textContent = `${text.value.length} / 1,200`;
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const payload = {
      displayName: data.get("displayName"),
      avatar: data.get("avatar"),
      rating: Number(data.get("rating")),
      review: data.get("review"),
      role: data.get("role"),
      businessWebsite: (data.get("businessWebsite") || "").trim().replace(/^https?:\/\//i, ""),
      website: data.get("website") || ""
    };

    submit.disabled = true;
    submit.textContent = "Submitting…";
    status.className = "review-status";
    status.textContent = "";

    try {
      const response = await fetch(REVIEWS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "apikey": SUPABASE_PUBLISHABLE_KEY
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to submit review.");
      if (result.reviewId && result.managementToken && window.AnchorReviewManagement) {
        window.AnchorReviewManagement.remember(result.reviewId, result.managementToken);
      }
      status.textContent = result.message || "Thanks for your review! Keep this browser to manage your review later.";
      form.reset();
      count.textContent = "0 / 1,200";
      updateRatingStars();
    } catch (error) {
      status.className = "review-status is-error";
      status.textContent = error.message || "Something went wrong. Please try again.";
    } finally {
      submit.disabled = false;
      submit.textContent = "Submit review";
    }
  });
}
