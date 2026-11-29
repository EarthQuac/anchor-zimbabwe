(() => {
  const shortcut = document.querySelector(".reviews-float-link");
  if (!shortcut) return;

  const title = shortcut.querySelector("strong");
  const subtitle = shortcut.querySelector("em");
  const mobileView = window.matchMedia("(max-width: 640px)");
  if (mobileView.matches) {
    title.textContent = "Reviews";
    subtitle.textContent = "";
    shortcut.setAttribute("aria-label", "Read client reviews");
  }

  const updateVisibility = () => shortcut.classList.toggle("show", window.scrollY > 260);
  updateVisibility();
  window.addEventListener("scroll", updateVisibility, { passive: true });

  // Keep the mobile shortcut static: icon + Reviews, with no review previews.
  if (mobileView.matches) return;

  const defaultState = {
    title: title.textContent,
    subtitle: subtitle.textContent,
    label: "Read client reviews"
  };
  const endpoint = "https://hlzsyijfgvqrmnkvuljp.supabase.co/functions/v1/reviews";
  const apiKey = "sb_publishable_ZfNUy_TJwGbnQXdVdBQA7w_LS2cGROa";

  const excerpt = value => {
    const clean = String(value || "").replace(/\\s+/g, " ").trim();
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
      const items = reviews
        .filter(review => review.display_name && review.review_text)
        .map(review => ({
          title: mobileView.matches ? "“" + excerpt(review.review_text) + "”" : review.display_name,
          subtitle: mobileView.matches ? "" : "“" + excerpt(review.review_text) + "”",
          label: "Read client review"
        }));

      if (!items.length) return;

      // Always return to the original shortcut state between review previews,
      // even when there is only one published review.
      const states = [defaultState, ...items];
      let index = 0;

      const showNext = () => {
        index = (index + 1) % states.length;
        const state = states[index];
        shortcut.classList.add("is-changing");
        window.setTimeout(() => {
          title.textContent = state.title;
          subtitle.textContent = state.subtitle;
          shortcut.setAttribute("aria-label", state.label);
          shortcut.classList.remove("is-changing");
        }, 180);
      };

      window.setTimeout(() => {
        showNext();
        window.setInterval(showNext, 5200);
      }, 2600);
    })
    .catch(() => {});
})();
