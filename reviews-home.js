(() => {
  const root = document.getElementById("home-review-list");
  if (!root) return;

  const REVIEWS_ENDPOINT = "https://hlzsyijfgvqrmnkvuljp.supabase.co/functions/v1/reviews";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ZfNUy_TJwGbnQXdVdBQA7w_LS2cGROa";
  const icons = {
    anchor: "⚓", user: "👤", briefcase: "💼", code: "⌨",
    laptop: "💻", globe: "🌐", star: "★", rocket: "🚀",
    palette: "🎨", building: "🏢"
  };

  fetch(REVIEWS_ENDPOINT, {
    headers: {
      "Accept": "application/json",
      "apikey": SUPABASE_PUBLISHABLE_KEY
    }
  })
    .then(response => {
      if (!response.ok) throw new Error("Reviews unavailable");
      return response.json();
    })
    .then(({ reviews = [] }) => {
      if (!reviews.length) {
        root.innerHTML = '<p class="reviews-empty">No published reviews yet. If you have worked with Anchor, <a href="/reviews.html">be the first to share your experience.</a></p>';
        return;
      }

      root.replaceChildren(...reviews.slice(0, 3).map(review => {
        const card = document.createElement("article");
        card.className = "home-review-card";

        const top = document.createElement("div");
        top.className = "home-review-top";

        const avatar = document.createElement("span");
        avatar.className = "home-review-avatar";
        avatar.textContent = icons[review.avatar] || "⚓";

        const identity = document.createElement("div");
        const name = document.createElement("span");
        name.className = "home-review-name";
        name.textContent = review.display_name;

        const date = document.createElement("time");
        date.className = "home-review-date";
        date.dateTime = review.created_at;
        date.textContent = new Date(review.created_at).toLocaleDateString(undefined, {
          year: "numeric",
          month: "short"
        });

        identity.append(name, date);

        const stars = document.createElement("span");
        stars.className = "home-review-stars";
        stars.setAttribute("aria-label", review.rating + " out of 5 stars");
        stars.textContent = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);

        top.append(avatar, identity, stars);

        const body = document.createElement("p");
        body.className = "home-review-text";
        body.textContent = review.review_text;

        card.append(top, body);
        return card;
      }));
    })
    .catch(() => {
      root.innerHTML = '<p class="reviews-empty">Customer reviews are temporarily unavailable.</p>';
    });
})();
