(() => {
  const wall = document.getElementById("review-wall");
  const summary = document.getElementById("review-wall-summary");
  if (!wall) return;

  const endpoint = "https://hlzsyijfgvqrmnkvuljp.supabase.co/functions/v1/reviews";
  const apiKey = "sb_publishable_ZfNUy_TJwGbnQXdVdBQA7w_LS2cGROa";
  const TOKEN_KEY = "anchor_review_management";
  const icons = { anchor:"⚓", user:"👤", briefcase:"💼", code:"⌨", laptop:"💻", globe:"🌐", star:"★", rocket:"🚀", palette:"🎨", building:"🏢" };
  const make = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  };
  const getTokens = () => {
    try { return JSON.parse(localStorage.getItem(TOKEN_KEY) || "{}"); } catch { return {}; }
  };
  const saveTokens = tokens => localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
  const deleteDialog = document.getElementById("review-delete-dialog");
  const deleteConfirm = document.getElementById("review-delete-confirm");
  const deleteCancel = document.getElementById("review-delete-cancel");
  let resolveDelete = null;
  const askDelete = () => new Promise(resolve => {
    if (!deleteDialog || !deleteConfirm || !deleteCancel) { resolve(false); return; }
    resolveDelete = resolve;
    deleteDialog.showModal();
  });
  const finishDelete = value => {
    if (deleteDialog?.open) deleteDialog.close();
    if (resolveDelete) resolveDelete(value);
    resolveDelete = null;
  };
  deleteConfirm?.addEventListener("click", () => finishDelete(true));
  deleteCancel?.addEventListener("click", () => finishDelete(false));
  deleteDialog?.addEventListener("click", event => {
    if (event.target === deleteDialog) finishDelete(false);
  });
  deleteDialog?.addEventListener("cancel", event => { event.preventDefault(); finishDelete(false); });
  const relativeTime = value => {
    const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
    if (seconds < 60) return "just now";
    const units = [["year",31536000],["month",2592000],["week",604800],["day",86400],["hour",3600],["minute",60]];
    const [unit,size] = units.find(([,size]) => seconds >= size) || ["minute",60];
    return new Intl.RelativeTimeFormat(undefined,{numeric:"always"}).format(-Math.floor(seconds/size),unit);
  };
  let publishedReviews = [];
  const updateSummary = () => {
    if (!summary) return;
    const total = publishedReviews.length;
    if (!total) { summary.textContent = "No published reviews yet"; return; }
    const average = publishedReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / total;
    summary.textContent = `${total} ${total === 1 ? "published review" : "published reviews"} · ${average.toFixed(1)} / 5 average`;
  };

  const request = async (method, payload) => {
    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type":"application/json", "Accept":"application/json", apikey:apiKey },
      ...(payload ? { body:JSON.stringify(payload) } : {})
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Something went wrong.");
    return result;
  };

  function renderEditor(card, review, token, actions) {
    const editor = make("form","review-inline-editor");
    const name = make("input");
    name.value = review.display_name || "";
    name.maxLength = 40;
    name.required = true;
    name.setAttribute("aria-label","Your name");
    const role = make("select");
    role.setAttribute("aria-label","Your role");
    ["Founder","Co-founder","CEO / Director","Manager","Accountant","Employee","Other"].forEach(value => {
      const option=make("option","",value); option.value=value; option.selected=(review.role||"")===value; role.append(option);
    });
    const website = make("input");
    website.type="text";
    website.value=(review.business_website||"").replace(/^https:\/\//i,"");
    website.required=true;
    website.setAttribute("aria-label","Your business website");
    const rating = make("select");
    rating.setAttribute("aria-label","Your rating");
    for (let n=1;n<=5;n++) {
      const option=make("option","",`${n} ${n===1?"star":"stars"}`);
      option.value=String(n); option.selected=Number(review.rating)===n; rating.append(option);
    }
    const text = make("textarea");
    text.value = review.review_text || "";
    text.minLength=15; text.maxLength=1200; text.required=true;
    text.setAttribute("aria-label","Your review");
    const buttons=make("div","review-inline-actions");
    const save=make("button","review-manage-button","Save changes"); save.type="submit";
    const cancel=make("button","review-manage-button is-secondary","Cancel"); cancel.type="button";
    const status=make("p","review-inline-status");
    cancel.addEventListener("click",()=>editor.remove());
    editor.addEventListener("submit",async event=>{
      event.preventDefault();
      if(!editor.reportValidity()) return;
      save.disabled=true; save.textContent="Saving…"; status.textContent="";
      try {
        const result=await request("PATCH",{id:review.id,managementToken:token,displayName:name.value,role:role.value,businessWebsite:website.value.replace(/^https?:\/\//i,""),avatar:review.avatar,rating:Number(rating.value),review:text.value});
        status.textContent=result.message;
        save.textContent="Submitted";
        setTimeout(()=>window.location.reload(),1200);
      } catch(error) { status.textContent=error.message; save.disabled=false; save.textContent="Save changes"; }
    });
    buttons.append(save,cancel);
    editor.append(name,role,website,rating,text,buttons,status);
    actions.replaceWith(editor);
  }

  fetch(endpoint,{headers:{Accept:"application/json",apikey:apiKey}})
    .then(response=>{if(!response.ok) throw new Error("Reviews unavailable"); return response.json();})
    .then(({reviews=[]})=>{
      publishedReviews = [...reviews];
      if(!reviews.length){
        wall.replaceChildren();
        const empty=make("div","review-wall-empty");
        empty.append(make("strong","","No reviews have been published yet."));
        empty.append(make("span","","If you've worked with Anchor, we'd love you to leave the first review."));
        wall.append(empty);
        if(summary) summary.textContent="No published reviews yet";
        return;
      }
      updateSummary();
      const tokens=getTokens();
      const cards=reviews.map(review=>{
        const card=make("article","floating-review-card");
        const score=Math.max(0,Math.min(5,Number(review.rating)||0));
        const stars=make("div","floating-review-rating");
        const starDisplay=make("span","floating-review-stars","★".repeat(score)+"☆".repeat(5-score));
        starDisplay.setAttribute("aria-label",`${score} out of 5 stars`);
        stars.append(starDisplay);

        const quote=make("div","floating-review-quote","“");
        quote.setAttribute("aria-hidden","true");
        const reviewText=make("p","floating-review-text",review.review_text||"");

        const footer=make("div","floating-review-footer");
        const avatar=make("span","floating-review-avatar",icons[review.avatar]||"⚓");
        avatar.setAttribute("aria-hidden","true");
        const identity=make("div","floating-review-identity");
        identity.append(make("span","floating-review-name",review.display_name||"Anchor client"));
        if(review.role) identity.append(make("span","floating-review-role",review.role));
        if(review.business_website) {
          const site=make("a","floating-review-website");
          try { const parsed=new URL(review.business_website); if(parsed.protocol==="https:") { site.href=parsed.href; site.textContent=parsed.hostname.replace(/^www\\./i,""); site.target="_blank"; site.rel="noopener noreferrer"; identity.append(site); } } catch {}
        }
        const date=make("time","floating-review-date");
        if(review.created_at){date.dateTime=review.created_at;date.textContent=new Date(review.created_at).toLocaleDateString(undefined,{year:"numeric",month:"short"});}
        identity.append(date);
        footer.append(avatar,identity);

        card.append(stars,quote,reviewText);
        if(review.edited_at){
          const edited=make("p","floating-review-edited",`Edited ${relativeTime(review.edited_at)}`);
          card.append(edited);
        }
        card.append(footer);

        const token=tokens[review.id];
        if(token){
          const actions=make("div","review-manage-actions");
          const edit=make("button","review-manage-button","Edit"); edit.type="button";
          const remove=make("button","review-manage-button is-danger","Delete"); remove.type="button";
          edit.addEventListener("click",()=>renderEditor(card,review,token,actions));
          remove.addEventListener("click",async()=>{
            if(!(await askDelete())) return;
            remove.disabled=true; remove.textContent="Deleting…";
            try { await request("DELETE",{id:review.id,managementToken:token}); delete tokens[review.id]; saveTokens(tokens); publishedReviews = publishedReviews.filter(item => item.id !== review.id); card.remove(); updateSummary(); }
            catch(error){const message=make("p","review-inline-status",error.message);actions.after(message);remove.disabled=false;remove.textContent="Delete";}
          });
          actions.append(edit,remove); card.append(actions);
        }
        return card;
      });
      wall.replaceChildren(...cards);
    })
    .catch(()=>{
      wall.replaceChildren(make("div","review-wall-empty","Client reviews are temporarily unavailable. Please try again shortly."));
      if(summary) summary.textContent="Reviews unavailable right now";
    });
  window.AnchorReviewManagement = {
    remember(id,token) { const tokens=getTokens(); tokens[id]=token; saveTokens(tokens); }
  };
})();