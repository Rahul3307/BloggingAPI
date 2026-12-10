// Global frontend application state
const state = {
    user: null,
    currentView: "feed",
    posts: [],
    myPosts: [],
    users: [],
    activePostId: null,
    searchQuery: "",
    userSearchQuery: ""
};

// Cached DOM element references for views, forms, buttons, and modals
const els = {
    authView: document.getElementById("auth-view"),
    appView: document.getElementById("app-view"),
    mainNav: document.getElementById("main-nav"),
    navUsername: document.getElementById("nav-username"),
    logoutBtn: document.getElementById("logout-btn"),
    statusBanner: document.getElementById("status-banner"),
    statusText: document.getElementById("status-text"),
    statusClose: document.getElementById("status-close"),

    tabLogin: document.getElementById("tab-login"),
    tabRegister: document.getElementById("tab-register"),
    loginForm: document.getElementById("login-form"),
    registerForm: document.getElementById("register-form"),

    navBtns: document.querySelectorAll(".nav-btn"),
    views: {
        feed: document.getElementById("view-feed"),
        users: document.getElementById("view-users"),
        mine: document.getElementById("view-mine"),
        write: document.getElementById("view-write"),
        profile: document.getElementById("view-profile")
    },

    feedList: document.getElementById("feed-list"),
    usersList: document.getElementById("users-list"),
    mineList: document.getElementById("mine-list"),
    feedSearchForm: document.getElementById("feed-search-form"),
    feedSearchInput: document.getElementById("feed-search-input"),
    feedSearchClear: document.getElementById("feed-search-clear"),
    refreshFeedBtn: document.getElementById("refresh-feed-btn"),
    userSearchForm: document.getElementById("user-search-form"),
    userSearchInput: document.getElementById("user-search-input"),
    userSearchClear: document.getElementById("user-search-clear"),
    refreshUsersBtn: document.getElementById("refresh-users-btn"),
    newPostShortcut: document.getElementById("new-post-shortcut"),

    writeHeading: document.getElementById("write-heading"),
    cancelEditBtn: document.getElementById("cancel-edit-btn"),
    postForm: document.getElementById("post-form"),
    editPostId: document.getElementById("edit-post-id"),
    postTitle: document.getElementById("post-title"),
    postStatus: document.getElementById("post-status"),
    postContent: document.getElementById("post-content"),
    postSubmitBtn: document.getElementById("post-submit-btn"),

    profileUsernameDisplay: document.getElementById("profile-username-display"),
    profileFollowers: document.getElementById("profile-followers"),
    profileFollowing: document.getElementById("profile-following"),
    profileFollowersBtn: document.getElementById("profile-followers-btn"),
    profileFollowingBtn: document.getElementById("profile-following-btn"),
    profileForm: document.getElementById("profile-form"),
    profileUsername: document.getElementById("profile-username"),
    profileBio: document.getElementById("profile-bio"),
    deleteAccountBtn: document.getElementById("delete-account-btn"),

    postModal: document.getElementById("post-modal"),
    modalBackdrop: document.getElementById("modal-backdrop"),
    modalClose: document.getElementById("modal-close"),
    modalAuthor: document.getElementById("modal-author"),
    modalDate: document.getElementById("modal-date"),
    modalTitle: document.getElementById("modal-title"),
    modalContent: document.getElementById("modal-content"),
    modalLikeBtn: document.getElementById("modal-like-btn"),
    modalUnlikeBtn: document.getElementById("modal-unlike-btn"),
    modalDislikeBtn: document.getElementById("modal-dislike-btn"),
    modalLikersBtn: document.getElementById("modal-likers-btn"),
    modalLikesCount: document.getElementById("modal-likes-count"),
    modalDislikesCount: document.getElementById("modal-dislikes-count"),
    modalLikersBox: document.getElementById("modal-likers-box"),
    modalLikersList: document.getElementById("modal-likers-list"),
    commentForm: document.getElementById("comment-form"),
    commentInput: document.getElementById("comment-input"),
    commentsList: document.getElementById("comments-list"),

    followModal: document.getElementById("follow-modal"),
    followModalBackdrop: document.getElementById("follow-modal-backdrop"),
    followModalClose: document.getElementById("follow-modal-close"),
    followModalTitle: document.getElementById("follow-modal-title"),
    followModalList: document.getElementById("follow-modal-list")
};

// Wrapper around fetch that sends auth cookies and throws on non-OK HTTP responses
async function apiFetch(url, options = {}) {
    const config = {
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        },
        ...options
    };

    const res = await fetch(url, config);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        const err = new Error(data.message || "Request failed");
        err.status = res.status;
        throw err;
    }

    return data;
}

// Display a status notification banner at the top of the page
function showStatus(message, isError = false) {
    els.statusText.textContent = message.toUpperCase();
    els.statusBanner.classList.toggle("error", isError);
    els.statusBanner.classList.remove("hidden");
}

// Hide the status notification banner
function hideStatus() {
    els.statusBanner.classList.add("hidden");
}

// Format an ISO timestamp into YYYY-MM-DD for display
function formatDate(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "";
    return d.toISOString().slice(0, 10);
}

// Escape HTML special characters to prevent XSS when rendering user content
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text == null ? "" : String(text);
    return div.innerHTML;
}

// Check whether the currently logged-in user is the author of a given post
function isOwnPost(post) {
    if (!state.user || !post) return false;
    if (post.userID && state.user._id) {
        return String(post.userID) === String(state.user._id);
    }
    return post.author && state.user.username && post.author === state.user.username;
}

// Switch UI to the authenticated state and open the main feed
function setLoggedInUI(user) {
    state.user = user;
    els.authView.classList.add("hidden");
    els.appView.classList.remove("hidden");
    els.mainNav.classList.remove("hidden");
    els.navUsername.textContent = "USER: " + user.username;
    switchView("feed");
}

// Reset UI to the login/register screen and close any open modals
function setLoggedOutUI() {
    state.user = null;
    els.appView.classList.add("hidden");
    els.mainNav.classList.add("hidden");
    els.authView.classList.remove("hidden");
    closeModal();
}

// Toggle active navigation tab and visible view section, then load its data
function switchView(viewName) {
    state.currentView = viewName;
    els.navBtns.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    Object.entries(els.views).forEach(([key, section]) => {
        section.classList.toggle("hidden", key !== viewName);
    });

    if (viewName === "feed") {
        loadFeed();
    } else if (viewName === "users") {
        loadUsers();
    } else if (viewName === "mine") {
        loadMyPosts();
    } else if (viewName === "profile") {
        loadProfile();
    }
}

// Reset the post editor form back to "Create New Post" mode
function resetPostForm() {
    els.editPostId.value = "";
    els.postTitle.value = "";
    els.postStatus.value = "published";
    els.postContent.value = "";
    els.writeHeading.textContent = "CREATE NEW POST";
    els.postSubmitBtn.textContent = "PUBLISH POST";
    els.cancelEditBtn.classList.add("hidden");
}

// Verify if the browser has an active session cookie on initial page load
async function checkSession() {
    try {
        const data = await apiFetch("/api/users/me");
        setLoggedInUI(data.user);
    } catch {
        setLoggedOutUI();
    }
}

// Fetch published posts (optionally filtered by search query) and render the feed
async function loadFeed(query = state.searchQuery) {
    state.searchQuery = (query || "").trim();
    els.feedSearchClear.classList.toggle("hidden", !state.searchQuery);
    els.feedList.innerHTML = '<div class="empty-state">LOADING POSTS...</div>';
    try {
        const endpoint = state.searchQuery
            ? `/api/posts?q=${encodeURIComponent(state.searchQuery)}`
            : "/api/posts";
        const data = await apiFetch(endpoint);
        state.posts = data.fetchedPosts || [];
        renderFeed(state.posts);
    } catch (err) {
        if (err.status === 404) {
            state.posts = [];
            els.feedList.innerHTML = state.searchQuery
                ? `<div class="empty-state">NO POSTS MATCHING "${escapeHtml(state.searchQuery)}".</div>`
                : '<div class="empty-state">NO PUBLISHED POSTS YET.</div>';
        } else {
            els.feedList.innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
        }
    }
}

// Render the list of published post cards into the feed grid
function renderFeed(posts) {
    if (!posts.length) {
        els.feedList.innerHTML = '<div class="empty-state">NO PUBLISHED POSTS YET.</div>';
        return;
    }

    els.feedList.innerHTML = posts.map((post) => {
        const excerpt = (post.content || "").slice(0, 160) + ((post.content || "").length > 160 ? "..." : "");
        const own = isOwnPost(post);
        return `
            <article class="post-card" data-id="${escapeHtml(post._id)}">
                <div class="post-card-top">
                    <div class="post-meta">
                        <span class="meta-tag">BY ${escapeHtml(post.author || "UNKNOWN")}</span>
                        <span class="meta-tag secondary">${escapeHtml(formatDate(post.createdDate))}</span>
                        ${own ? '<span class="meta-tag published">YOUR POST</span>' : ""}
                    </div>
                    <h3 class="post-title">${escapeHtml(post.title)}</h3>
                    <p class="post-excerpt">${escapeHtml(excerpt)}</p>
                </div>
                <div class="post-actions">
                    <button type="button" class="btn btn-primary" data-action="read" data-id="${escapeHtml(post._id)}">READ</button>
                    ${own ? `
                        <span class="meta-tag secondary">LIKES: ${post.likes || 0}</span>
                        <span class="meta-tag secondary">DISLIKES: ${post.dislikes || 0}</span>
                    ` : `
                        <button type="button" class="btn btn-secondary" data-action="like" data-id="${escapeHtml(post._id)}">LIKE (${post.likes || 0})</button>
                        <button type="button" class="btn btn-muted" data-action="unlike" data-id="${escapeHtml(post._id)}">UNLIKE</button>
                        <button type="button" class="btn btn-accent" data-action="dislike" data-id="${escapeHtml(post._id)}">DISLIKE (${post.dislikes || 0})</button>
                    `}
                </div>
            </article>
        `;
    }).join("");
}

// Fetch users matching the search query and render the user directory
async function loadUsers(query = state.userSearchQuery) {
    state.userSearchQuery = (query || "").trim();
    els.userSearchClear.classList.toggle("hidden", !state.userSearchQuery);
    els.usersList.innerHTML = '<div class="empty-state">LOADING USERS...</div>';
    try {
        const endpoint = state.userSearchQuery
            ? `/api/users/search?q=${encodeURIComponent(state.userSearchQuery)}`
            : "/api/users/search";
        const data = await apiFetch(endpoint);
        state.users = data.users || [];
        renderUsers(state.users);
    } catch (err) {
        els.usersList.innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
    }
}

// Render user cards with follower/following buttons and follow/unfollow controls
function renderUsers(users) {
    if (!users.length) {
        els.usersList.innerHTML = state.userSearchQuery
            ? `<div class="empty-state">NO USERS MATCHING "${escapeHtml(state.userSearchQuery)}".</div>`
            : '<div class="empty-state">NO USERS FOUND.</div>';
        return;
    }

    els.usersList.innerHTML = users.map((u) => {
        const isSelf = state.user && state.user._id && String(u._id) === String(state.user._id);
        return `
            <article class="post-card" data-id="${escapeHtml(u._id)}">
                <div class="post-card-top">
                    <div class="post-meta">
                        <span class="meta-tag">@${escapeHtml(u.username)}</span>
                        ${isSelf ? '<span class="meta-tag published">YOU</span>' : ""}
                    </div>
                    <p class="post-excerpt">${escapeHtml(u.bio || "NO BIO PROVIDED.")}</p>
                </div>
                <div class="post-actions">
                    <button type="button" class="btn btn-secondary" data-user-action="followers" data-id="${escapeHtml(u._id)}" data-username="${escapeHtml(u.username)}">FOLLOWERS (${u.followers || 0})</button>
                    <button type="button" class="btn btn-secondary" data-user-action="following" data-id="${escapeHtml(u._id)}" data-username="${escapeHtml(u.username)}">FOLLOWING (${u.following || 0})</button>
                    ${isSelf ? "" : u.isFollowing
                        ? `<button type="button" class="btn btn-muted" data-user-action="unfollow" data-id="${escapeHtml(u._id)}">UNFOLLOW</button>`
                        : `<button type="button" class="btn btn-primary" data-user-action="follow" data-id="${escapeHtml(u._id)}">FOLLOW</button>`}
                </div>
            </article>
        `;
    }).join("");
}

// Open the followers/following modal for a user and fetch the corresponding list
async function openFollowModal(userId, username, type) {
    els.followModalTitle.textContent = `${type.toUpperCase()} // @${username}`;
    els.followModalList.innerHTML = '<div class="comment-item">LOADING...</div>';
    els.followModal.classList.remove("hidden");

    try {
        const data = await apiFetch(`/api/users/${userId}/${type}`);
        const list = data[type] || [];
        if (!list.length) {
            els.followModalList.innerHTML = `<div class="comment-item">NO ${type.toUpperCase()} YET.</div>`;
            return;
        }
        els.followModalList.innerHTML = list.map((u) => `
            <div class="comment-item">
                <div class="comment-author">@${escapeHtml(u.username)}</div>
                <div class="comment-text">${escapeHtml(u.bio || "NO BIO PROVIDED.")}</div>
            </div>
        `).join("");
    } catch (err) {
        els.followModalList.innerHTML = `<div class="comment-item">${escapeHtml(err.message)}</div>`;
    }
}

// Close the followers/following modal
function closeFollowModal() {
    els.followModal.classList.add("hidden");
}

// Fetch all posts (published and drafts) created by the logged-in user
async function loadMyPosts() {
    els.mineList.innerHTML = '<div class="empty-state">LOADING YOUR POSTS...</div>';
    try {
        const data = await apiFetch("/api/posts/mine");
        state.myPosts = data.posts || [];
        renderMyPosts(state.myPosts);
    } catch (err) {
        els.mineList.innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
    }
}

// Render the logged-in user's posts with edit and delete controls
function renderMyPosts(posts) {
    if (!posts.length) {
        els.mineList.innerHTML = '<div class="empty-state">YOU HAVE NOT WRITTEN ANY POSTS YET.</div>';
        return;
    }

    els.mineList.innerHTML = posts.map((post) => {
        const excerpt = (post.content || "").slice(0, 140) + ((post.content || "").length > 140 ? "..." : "");
        const statusClass = post.publicationStatus === "published" ? "published" : "secondary";
        return `
            <article class="post-card" data-id="${escapeHtml(post._id)}">
                <div class="post-card-top">
                    <div class="post-meta">
                        <span class="meta-tag ${statusClass}">${escapeHtml((post.publicationStatus || "draft").toUpperCase())}</span>
                        <span class="meta-tag secondary">LIKES: ${post.likes || 0}</span>
                        <span class="meta-tag secondary">DISLIKES: ${post.dislikes || 0}</span>
                    </div>
                    <h3 class="post-title">${escapeHtml(post.title)}</h3>
                    <p class="post-excerpt">${escapeHtml(excerpt)}</p>
                </div>
                <div class="post-actions">
                    ${post.publicationStatus === "published" ? `<button type="button" class="btn btn-primary" data-action="read" data-id="${escapeHtml(post._id)}">READ</button>` : ""}
                    <button type="button" class="btn btn-secondary" data-action="edit" data-id="${escapeHtml(post._id)}">EDIT</button>
                    <button type="button" class="btn btn-danger" data-action="delete" data-id="${escapeHtml(post._id)}">DELETE</button>
                </div>
            </article>
        `;
    }).join("");
}

// Fetch the logged-in user's profile and populate the profile summary and form
async function loadProfile() {
    try {
        const data = await apiFetch("/api/users/me");
        const user = data.user;
        state.user = user;
        els.navUsername.textContent = "USER: " + user.username;
        els.profileUsernameDisplay.textContent = user.username;
        els.profileFollowers.textContent = user.followers ?? 0;
        els.profileFollowing.textContent = user.following ?? 0;
        els.profileUsername.value = user.username || "";
        els.profileBio.value = user.bio || "";
    } catch (err) {
        showStatus(err.message, true);
    }
}

// Open the full post detail modal, configure reaction controls, and load comments
async function openPostModal(postId) {
    state.activePostId = postId;
    els.modalLikersBox.classList.add("hidden");
    els.modalLikersList.innerHTML = "";
    els.commentsList.innerHTML = '<div class="comment-item">LOADING COMMENTS...</div>';

    try {
        const data = await apiFetch(`/api/posts/${postId}`);
        const post = data.postFetched;
        els.modalAuthor.textContent = "BY " + (post.author || "UNKNOWN");
        els.modalDate.textContent = formatDate(post.createdDate) || "PUBLISHED";
        els.modalTitle.textContent = post.title;
        els.modalContent.textContent = post.content;
        els.modalLikesCount.textContent = post.likes || 0;
        els.modalDislikesCount.textContent = post.dislikes || 0;
        const own = isOwnPost(post);
        els.modalLikeBtn.classList.toggle("hidden", own);
        els.modalUnlikeBtn.classList.toggle("hidden", own);
        els.modalDislikeBtn.classList.toggle("hidden", own);
        els.postModal.classList.remove("hidden");
        loadComments(postId);
    } catch (err) {
        showStatus(err.message, true);
    }
}

// Close the post detail modal
function closeModal() {
    state.activePostId = null;
    els.postModal.classList.add("hidden");
}

// Fetch and render all comments for the currently open post
async function loadComments(postId) {
    try {
        const data = await apiFetch(`/api/posts/${postId}/comments`);
        const comments = data.comments || [];
        if (!comments.length) {
            els.commentsList.innerHTML = '<div class="comment-item">NO COMMENTS YET.</div>';
            return;
        }
        els.commentsList.innerHTML = comments.map((c) => `
            <div class="comment-item">
                <div class="comment-author">${escapeHtml(c.author?.username || "USER")} // ${escapeHtml(formatDate(c.createdAt))}</div>
                <div class="comment-text">${escapeHtml(c.content)}</div>
            </div>
        `).join("");
    } catch (err) {
        els.commentsList.innerHTML = `<div class="comment-item">${escapeHtml(err.message)}</div>`;
    }
}

// Send like, unlike, or dislike requests and update UI counters
async function handleReaction(postId, action) {
    try {
        let data;
        if (action === "like") {
            data = await apiFetch(`/api/posts/${postId}/like`, { method: "POST" });
        } else if (action === "unlike") {
            data = await apiFetch(`/api/posts/${postId}/like`, { method: "DELETE" });
        } else if (action === "dislike") {
            data = await apiFetch(`/api/posts/${postId}/dislike`, { method: "POST" });
        }

        showStatus(data.message || "Updated");

        if (state.activePostId === postId) {
            if (data.likes !== undefined) els.modalLikesCount.textContent = data.likes;
            if (data.dislikes !== undefined) els.modalDislikesCount.textContent = data.dislikes;
        }

        if (state.currentView === "feed") {
            loadFeed();
        }
    } catch (err) {
        showStatus(err.message, true);
    }
}

/* EVENT LISTENERS */
els.statusClose.addEventListener("click", hideStatus);

els.tabLogin.addEventListener("click", () => {
    els.tabLogin.classList.add("active");
    els.tabRegister.classList.remove("active");
    els.loginForm.classList.remove("hidden");
    els.registerForm.classList.add("hidden");
});

els.tabRegister.addEventListener("click", () => {
    els.tabRegister.classList.add("active");
    els.tabLogin.classList.remove("active");
    els.registerForm.classList.remove("hidden");
    els.loginForm.classList.add("hidden");
});

els.loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const identifier = document.getElementById("login-identifier").value.trim();
    const password = document.getElementById("login-password").value;
    const payload = identifier.includes("@")
        ? { email: identifier, password }
        : { username: identifier, password };

    try {
        const data = await apiFetch("/api/auth/login", {
            method: "POST",
            body: JSON.stringify(payload)
        });
        showStatus(data.message || "Logged in");
        els.loginForm.reset();
        setLoggedInUI(data.user);
    } catch (err) {
        showStatus(err.message, true);
    }
});

els.registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
        username: document.getElementById("reg-username").value.trim(),
        email: document.getElementById("reg-email").value.trim(),
        password: document.getElementById("reg-password").value,
        bio: document.getElementById("reg-bio").value.trim()
    };

    try {
        const data = await apiFetch("/api/auth/register", {
            method: "POST",
            body: JSON.stringify(payload)
        });
        showStatus(data.message || "Registered");
        els.registerForm.reset();
        setLoggedInUI(data.user);
    } catch (err) {
        showStatus(err.message, true);
    }
});

els.logoutBtn.addEventListener("click", async () => {
    try {
        await apiFetch("/api/auth/logout", { method: "POST" });
        showStatus("Logged out");
        setLoggedOutUI();
    } catch (err) {
        showStatus(err.message, true);
    }
});

els.navBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        if (btn.dataset.view === "write" && !els.editPostId.value) {
            resetPostForm();
        }
        switchView(btn.dataset.view);
    });
});

els.refreshFeedBtn.addEventListener("click", () => loadFeed());

els.feedSearchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    loadFeed(els.feedSearchInput.value);
});

els.feedSearchClear.addEventListener("click", () => {
    els.feedSearchInput.value = "";
    loadFeed("");
});

els.refreshUsersBtn.addEventListener("click", () => loadUsers());

els.userSearchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    loadUsers(els.userSearchInput.value);
});

els.userSearchClear.addEventListener("click", () => {
    els.userSearchInput.value = "";
    loadUsers("");
});

els.usersList.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-user-action]");
    if (!btn) return;
    const action = btn.dataset.userAction;
    const id = btn.dataset.id;
    const username = btn.dataset.username || "USER";

    if (action === "followers" || action === "following") {
        openFollowModal(id, username, action);
    } else if (action === "follow" || action === "unfollow") {
        try {
            const data = await apiFetch(`/api/users/${id}/follow`, {
                method: action === "follow" ? "POST" : "DELETE"
            });
            showStatus(data.message || "Updated");
            loadUsers();
        } catch (err) {
            showStatus(err.message, true);
        }
    }
});

els.profileFollowersBtn.addEventListener("click", () => {
    openFollowModal("me", state.user?.username || "ME", "followers");
});

els.profileFollowingBtn.addEventListener("click", () => {
    openFollowModal("me", state.user?.username || "ME", "following");
});

els.followModalClose.addEventListener("click", closeFollowModal);
els.followModalBackdrop.addEventListener("click", closeFollowModal);

els.newPostShortcut.addEventListener("click", () => {
    resetPostForm();
    switchView("write");
});

els.cancelEditBtn.addEventListener("click", () => {
    resetPostForm();
    switchView("mine");
});

els.postForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = els.editPostId.value;
    const payload = {
        title: els.postTitle.value.trim(),
        content: els.postContent.value.trim(),
        publicationStatus: els.postStatus.value
    };

    try {
        if (editId) {
            const data = await apiFetch(`/api/posts/${editId}`, {
                method: "PUT",
                body: JSON.stringify(payload)
            });
            showStatus(data.message || "Post updated");
        } else {
            const data = await apiFetch("/api/posts", {
                method: "POST",
                body: JSON.stringify(payload)
            });
            showStatus(data.message || "Post created");
        }
        resetPostForm();
        switchView("mine");
    } catch (err) {
        showStatus(err.message, true);
    }
});

els.feedList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === "read") {
        openPostModal(id);
    } else {
        handleReaction(id, action);
    }
});

els.mineList.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;

    if (action === "read") {
        openPostModal(id);
    } else if (action === "edit") {
        const post = state.myPosts.find((p) => p._id === id);
        if (!post) return;
        els.editPostId.value = post._id;
        els.postTitle.value = post.title;
        els.postStatus.value = post.publicationStatus || "draft";
        els.postContent.value = post.content;
        els.writeHeading.textContent = "EDIT POST";
        els.postSubmitBtn.textContent = "UPDATE POST";
        els.cancelEditBtn.classList.remove("hidden");
        switchView("write");
    } else if (action === "delete") {
        if (!window.confirm("DELETE THIS POST PERMANENTLY?")) return;
        try {
            const data = await apiFetch(`/api/posts/${id}`, { method: "DELETE" });
            showStatus(data.message || "Post deleted");
            loadMyPosts();
        } catch (err) {
            showStatus(err.message, true);
        }
    }
});

els.profileForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
        username: els.profileUsername.value.trim(),
        bio: els.profileBio.value.trim()
    };

    try {
        const data = await apiFetch("/api/users/me", {
            method: "PUT",
            body: JSON.stringify(payload)
        });
        showStatus("Profile updated");
        state.user = { ...state.user, ...data.updatedUser };
        els.navUsername.textContent = "USER: " + data.updatedUser.username;
        els.profileUsernameDisplay.textContent = data.updatedUser.username;
    } catch (err) {
        showStatus(err.message, true);
    }
});

els.deleteAccountBtn.addEventListener("click", async () => {
    if (!window.confirm("DELETE YOUR ACCOUNT PERMANENTLY?")) return;
    try {
        const data = await apiFetch("/api/users/me", { method: "DELETE" });
        showStatus(data.message || "Account deleted");
        setLoggedOutUI();
    } catch (err) {
        showStatus(err.message, true);
    }
});

els.modalClose.addEventListener("click", closeModal);
els.modalBackdrop.addEventListener("click", closeModal);

els.modalLikeBtn.addEventListener("click", () => {
    if (state.activePostId) handleReaction(state.activePostId, "like");
});

els.modalUnlikeBtn.addEventListener("click", () => {
    if (state.activePostId) handleReaction(state.activePostId, "unlike");
});

els.modalDislikeBtn.addEventListener("click", () => {
    if (state.activePostId) handleReaction(state.activePostId, "dislike");
});

els.modalLikersBtn.addEventListener("click", async () => {
    if (!state.activePostId) return;
    try {
        const data = await apiFetch(`/api/posts/${state.activePostId}/likes`);
        const users = data.usersLiked || [];
        els.modalLikersBox.classList.remove("hidden");
        els.modalLikersList.innerHTML = users.length
            ? users.map((u) => `<span class="meta-tag">${escapeHtml(u)}</span>`).join("")
            : "<span>NO LIKES YET</span>";
    } catch (err) {
        showStatus(err.message, true);
    }
});

els.commentForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!state.activePostId) return;
    const content = els.commentInput.value.trim();
    if (!content) return;

    try {
        await apiFetch(`/api/posts/${state.activePostId}/comments`, {
            method: "POST",
            body: JSON.stringify({ content })
        });
        els.commentInput.value = "";
        loadComments(state.activePostId);
    } catch (err) {
        showStatus(err.message, true);
    }
});

checkSession();
