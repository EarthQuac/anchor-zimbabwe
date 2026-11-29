(() => {
  const shortcut = document.querySelector(".reviews-float-link");
  if (!shortcut) return;

  const title = shortcut.querySelector("strong");
  const subtitle = shortcut.querySelector("em");
  const endpoint = "https://hlzsyijfgvqrmnkvuljp.supabase.co/functions/v1/reviews";
  const apiKey = "sb_publishable_ZfNUy_TJwGbnQXdVdBQA7w_LS2cGROa";

  const updateVisibility = () => shortcut.classList.toggle("show", window.scrollY > 260);
  updateVisibility();
  window.addEventListener("scroll", updateVisibility, { passive: true });

  const excerpt = value => {
    const clean = String(value || "").replace(/\s+/g, " ").trim();
    if (clean.length <= 88) return clean;
    const short = clean.slice(0, 88);
    const boundary = Math.max(short.lastIndexOf(". "), short.lastIndexOf("! "), short.lastIndexOf("? "), short.lastIndexOf(" "));
    return short.slice(0, boundary > 48 ? boundary : 85).replace(/[.,;:!?-]+$/, "") + "…";
  };

  fetch(endpoint, { headers: { Accept: "application/json", apikey: apiKey } })
    .then(response => {
      if (!response.ok) throw new Error("Reviews unavailable");
      return response.json();
    })
    .then(({ reviews = [] }) => {
      if (!reviews.length) return;
      const items = reviews
        .filter(review => review.display_name && review.review_text)
        .map(review => ({ name: review.display_name, quote: excerpt(review.review_text) }));
      if (!items.length) return;

      let index = 0;
      const showReview = () => {
        const item = items[index];
        shortcut.classList.add("is-changing");
        window.setTimeout(() => {
          title.textContent = item.name;
          subtitle.textContent = "“" + item.quote + "”";
          shortcut.setAttribute("aria-label", "Read " + item.name + "'s client review");
          shortcut.classList.remove("is-changing");
        }, 180);
        index = (index + 1) % items.length;
      };

      if (items.length === 1) {
        title.textContent = items[0].name;
        subtitle.textContent = "“" + items[0].quote + "”";
        shortcut.setAttribute("aria-label", "Read " + items[0].name + "'s client review");
        return;
      }

      window.setTimeout(showReview, 2600);
      window.setInterval(showReview, 6800);
    })
    .catch(() => {});
})();
