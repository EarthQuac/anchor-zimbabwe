(() => {
  const wall = document.getElementById("review-wall");
  const summary = document.getElementById("review-wall-summary");
  if (!wall) return;

  const endpoint = "https://hlzsyijfgvqrmnkvuljp.supabase.co/functions/v1/reviews";
  const apiKey = "sb_publishable_ZfNUy_TJwGbnQXdVdBQA7w_LS2cGROa";
  const icons = {
    anchor: "⚓", user: "👤", briefcase: "💼", code: "⌨",
    laptop: "💻", globe: "🌐", star: "★", rocket: "🚀",
    palette: "🎨", building: "🏢"
  };

  const make = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  };

  fetch(endpoint, {
    headers: { Accept: "application/json", apikey: apiKey }
  })
    .then(response => {
      if (!response.ok) throw new Error("Reviews unavailable");
      return response.json();
    })
    .then(({ reviews = [] }) => {
      if (!reviews.length) {
        wall.replaceChildren();
        const empty = make("div", "review-wall-empty");
        empty.append(make("strong", "", "The wall is waiting for its first story."));
        empty.append(make("span", "", "If you've worked with Anchor, you can be the first to share your experience."));
        wall.append(empty);
        if (summary) summary.textContent = "Be the first to share your experience";
        return;
      }

      const total = reviews.length;
      const average = reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / total;
      if (summary) summary.textContent = `${total} ${total === 1 ? "published review" : "published reviews"} · ${average.toFixed(1)} / 5 average`;

      const cards = reviews.map(review => {
        const card = make("article", "floating-review-card");
        const top = make("div", "floating-review-top");
        const avatar = make("span", "floating-review-avatar", icons[review.avatar] || "⚓");
        avatar.setAttribute("aria-hidden", "true");

        const identity = make("div", "floating-review-identity");
        identity.append(make("span", "floating-review-name", review.display_name || "Anchor client"));
        const date = make("time", "floating-review-date");
        if (review.created_at) {
          date.dateTime = review.created_at;
          date.textContent = new Date(review.created_at).toLocaleDateString(undefined, { year: "numeric", month: "short" });
        }
        identity.append(date);

        const stars = make("span", "floating-review-stars", "★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0))) + "☆".repeat(5 - Math.max(0, Math.min(5, Number(review.rating) || 0))));
        stars.setAttribute("aria-label", `${review.rating} out of 5 stars`);
        top.append(avatar, identity, stars);

        card.append(top, make("div", "floating-review-quote", "“"), make("p", "floating-review-text", review.review_text || ""));
        return card;
      });
      wall.replaceChildren(...cards);
    })
    .catch(() => {
      wall.replaceChildren(make("div", "review-wall-empty", "Client reviews are temporarily unavailable. Please try again shortly."));
      if (summary) summary.textContent = "Reviews unavailable right now";
    });
})();
