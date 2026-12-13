const apiStatusEl = document.getElementById('api-status');
const listingsCountEl = document.getElementById('listings-count');
const listingsStateEl = document.getElementById('listings-state');
const listingsGridEl = document.getElementById('listings-grid');

const filtersFormEl = document.getElementById('filters-form');
const searchInputEl = document.getElementById('search-input');
const categorySelectEl = document.getElementById('category-select');
const conditionSelectEl = document.getElementById('condition-select');
const statusSelectEl = document.getElementById('status-select');
const sortSelectEl = document.getElementById('sort-select');
const minPriceInputEl = document.getElementById('min-price-input');
const maxPriceInputEl = document.getElementById('max-price-input');
const clearFiltersBtnEl = document.getElementById('clear-filters-btn');

const modalEl = document.getElementById('listing-modal');
const modalCloseBtnEl = document.getElementById('modal-close-btn');
const modalCategoryEl = document.getElementById('modal-category');
const modalStatusEl = document.getElementById('modal-status');
const modalTitleEl = document.getElementById('modal-title');
const modalPriceEl = document.getElementById('modal-price');
const modalDescriptionEl = document.getElementById('modal-description');
const modalConditionEl = document.getElementById('modal-condition');
const modalSellerEl = document.getElementById('modal-seller');
const modalCampusEl = document.getElementById('modal-campus');
const modalPostedEl = document.getElementById('modal-posted');
const modalImageEl = document.getElementById('modal-image');
const modalImagePlaceholderEl = document.getElementById('modal-image-placeholder');
const modalManageEl = document.getElementById('modal-manage');
const modalStatusBtns = Array.from(document.querySelectorAll('.btn-status'));
const modalEditBtnEl = document.getElementById('modal-edit-btn');
const modalDeleteBtnEl = document.getElementById('modal-delete-btn');
const modalDeleteConfirmEl = document.getElementById('modal-delete-confirm');
const modalDeleteCancelEl = document.getElementById('modal-delete-cancel');
const modalDeleteYesEl = document.getElementById('modal-delete-yes');
const modalErrorEl = document.getElementById('modal-error');
const modalReportEl = document.getElementById('modal-report');
const reportListingBtnEl = document.getElementById('report-listing-btn');

const openCreateBtnEl = document.getElementById('open-create-btn');
const formModalEl = document.getElementById('listing-form-modal');
const formModalTitleEl = document.getElementById('form-modal-title');
const formModalCloseBtnEl = document.getElementById('form-modal-close-btn');
const listingFormEl = document.getElementById('listing-form');
const fieldTitleEl = document.getElementById('field-title');
const fieldPriceEl = document.getElementById('field-price');
const fieldCategoryEl = document.getElementById('field-category');
const categorySuggestionsEl = document.getElementById('category-suggestions');
const fieldConditionEl = document.getElementById('field-condition');
const fieldStatusEl = document.getElementById('field-status');
const fieldCampusEl = document.getElementById('field-campus');
const fieldDescriptionEl = document.getElementById('field-description');
const fieldImageEl = document.getElementById('field-image');
const formErrorEl = document.getElementById('form-error');
const formCancelBtnEl = document.getElementById('form-cancel-btn');
const formSubmitBtnEl = document.getElementById('form-submit-btn');

const guestActionsEl = document.getElementById('guest-actions');
const userActionsEl = document.getElementById('user-actions');
const loginBtnEl = document.getElementById('login-btn');
const registerBtnEl = document.getElementById('register-btn');
const profileBtnEl = document.getElementById('profile-btn');
const logoutBtnEl = document.getElementById('logout-btn');

const authModalEl = document.getElementById('auth-modal');
const authModalTitleEl = document.getElementById('auth-modal-title');
const authSubtitleEl = document.getElementById('auth-subtitle');
const authFormEl = document.getElementById('auth-form');
const authNameFieldEl = document.getElementById('auth-name-field');
const authCampusFieldEl = document.getElementById('auth-campus-field');
const authNameEl = document.getElementById('auth-name');
const authEmailEl = document.getElementById('auth-email');
const authCampusEl = document.getElementById('auth-campus');
const authPasswordEl = document.getElementById('auth-password');
const authErrorEl = document.getElementById('auth-error');
const authSubmitBtnEl = document.getElementById('auth-submit-btn');
const authCloseBtnEl = document.getElementById('auth-close-btn');
const authCancelBtnEl = document.getElementById('auth-cancel-btn');
const authSwitchBtnEl = document.getElementById('auth-switch-btn');
const authSwitchTextEl = document.getElementById('auth-switch-text');

const profileModalEl = document.getElementById('profile-modal');
const profileCloseBtnEl = document.getElementById('profile-close-btn');
const profileAvatarEl = document.getElementById('profile-avatar');
const profileModalTitleEl = document.getElementById('profile-modal-title');
const profileMetaEl = document.getElementById('profile-meta');
const profileStateEl = document.getElementById('profile-state');
const profileListingsEl = document.getElementById('profile-listings');
const profileEditBtnEl = document.getElementById('profile-edit-btn');

const profileEditModalEl = document.getElementById('profile-edit-modal');
const profileEditFormEl = document.getElementById('profile-edit-form');
const profileEditNameEl = document.getElementById('profile-edit-name');
const profileEditCampusEl = document.getElementById('profile-edit-campus');
const profileEditErrorEl = document.getElementById('profile-edit-error');
const profileEditSaveBtnEl = document.getElementById('profile-edit-save-btn');
const profileEditCloseBtnEl = document.getElementById('profile-edit-close-btn');
const profileEditCancelBtnEl = document.getElementById('profile-edit-cancel-btn');

const messagesBtnEl = document.getElementById('messages-btn');
const messagesBadgeEl = document.getElementById('messages-badge');

const modalInterestEl = document.getElementById('modal-interest');
const expressInterestBtnEl = document.getElementById('express-interest-btn');

const interestModalEl = document.getElementById('interest-modal');
const interestListingEl = document.getElementById('interest-listing');
const interestFormEl = document.getElementById('interest-form');
const interestMessageEl = document.getElementById('interest-message');
const interestErrorEl = document.getElementById('interest-error');
const interestSubmitBtnEl = document.getElementById('interest-submit-btn');
const interestCloseBtnEl = document.getElementById('interest-close-btn');
const interestCancelBtnEl = document.getElementById('interest-cancel-btn');

const messagesModalEl = document.getElementById('messages-modal');
const messagesBackBtnEl = document.getElementById('messages-back-btn');
const messagesModalTitleEl = document.getElementById('messages-modal-title');
const messagesCloseBtnEl = document.getElementById('messages-close-btn');
const messagesStateEl = document.getElementById('messages-state');
const inboxViewEl = document.getElementById('inbox-view');
const threadViewEl = document.getElementById('thread-view');
const threadListingEl = document.getElementById('thread-listing');
const threadMessagesEl = document.getElementById('thread-messages');
const replyFormEl = document.getElementById('reply-form');
const replyMessageEl = document.getElementById('reply-message');
const replyErrorEl = document.getElementById('reply-error');
const replySubmitBtnEl = document.getElementById('reply-submit-btn');

const reportsBtnEl = document.getElementById('reports-btn');
const reportsBadgeEl = document.getElementById('reports-badge');
const reportsModalEl = document.getElementById('reports-modal');
const reportsCloseBtnEl = document.getElementById('reports-close-btn');
const reportsStateEl = document.getElementById('reports-state');
const reportsListEl = document.getElementById('reports-list');

const reportModalEl = document.getElementById('report-modal');
const reportListingEl = document.getElementById('report-listing');
const reportFormEl = document.getElementById('report-form');
const reportReasonEl = document.getElementById('report-reason');
const reportDetailsEl = document.getElementById('report-details');
const reportErrorEl = document.getElementById('report-error');
const reportSubmitBtnEl = document.getElementById('report-submit-btn');
const reportCloseBtnEl = document.getElementById('report-close-btn');
const reportCancelBtnEl = document.getElementById('report-cancel-btn');

const DEFAULT_CATEGORIES = [
  'Textbooks',
  'Electronics',
  'Dorm & Desk',
  'Accessories',
  'Transport',
  'Stationery'
];

const STATUS_BADGE_CLASSES = {
  available: 'is-available',
  reserved: 'is-reserved',
  sold: 'is-sold'
};

const STATUS_TRANSITIONS = {
  Available: ['Reserved', 'Sold'],
  Reserved: ['Available', 'Sold'],
  Sold: ['Available']
};

let searchDebounceTimer = null;
let latestLoadToken = 0;
let currentListing = null;
let editingListingId = null;
let currentUser = null;
let authMode = 'login';
let authIntent = null;
let activeInquiryId = null;
let activeReportListing = null;
let profileUserId = null;

/**
 * Format numeric price into USD currency string.
 */
function formatPrice(amount) {
  const isWhole = Number.isInteger(Number(amount));
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2
  }).format(amount);
}

/**
 * Format ISO timestamp into readable local date/time.
 */
function formatPostedDate(isoDate) {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(parsed);
}

function getStatusBadgeClass(status) {
  const key = String(status).toLowerCase();
  const variant = STATUS_BADGE_CLASSES[key] || 'is-available';
  return `availability-badge ${variant}`;
}

function fillMediaPlaceholder(container, label) {
  container.classList.add('is-placeholder');
  container.replaceChildren();
  const span = document.createElement('span');
  span.className = 'media-placeholder-label';
  span.textContent = label || 'No photo';
  container.appendChild(span);
}

/**
 * Whether the signed-in user may manage a listing (owner, admin, or legacy listing with no owner).
 */
function canManageListing(listing) {
  if (!currentUser || !listing) {
    return false;
  }
  if (currentUser.role === 'admin') {
    return true;
  }
  return listing.sellerId === null || listing.sellerId === currentUser.id;
}

function isStatusTransitionAllowed(from, to) {
  if (from === to) {
    return true;
  }
  return (STATUS_TRANSITIONS[from] || []).includes(to);
}

/**
 * Show the "express interest" control only when messaging the seller makes sense.
 */
function renderInterestControl(listing) {
  const isOwner = currentUser && (listing.sellerId === null || listing.sellerId === currentUser.id);
  const isModerator = currentUser && currentUser.role === 'admin';
  const canInquire = Boolean(listing.sellerId) && listing.status !== 'Sold';

  if (isOwner || isModerator || !canInquire) {
    modalInterestEl.hidden = true;
    return;
  }

  modalInterestEl.hidden = false;
  if (!currentUser) {
    expressInterestBtnEl.textContent = 'Log in to contact seller';
  } else {
    expressInterestBtnEl.textContent = 'Express interest';
  }
}

/**
 * Show the "report listing" control for signed-in non-owners who are not moderators.
 */
function renderReportControl(listing) {
  const isOwner = currentUser && listing.sellerId === currentUser.id;
  const canReport = Boolean(currentUser) && currentUser.role !== 'admin' && !isOwner;

  reportListingBtnEl.disabled = false;
  reportListingBtnEl.textContent = 'Report this listing';
  modalReportEl.hidden = !canReport;
}

/**
 * Build a single listing card DOM node safely without HTML string injection.
 */
function createListingCard(item) {
  const card = document.createElement('article');
  card.className = 'listing-card';
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `View details for ${item.title}`);

  const media = document.createElement('div');
  media.className = 'card-media';
  if (item.imageUrl) {
    const image = document.createElement('img');
    image.className = 'card-media-img';
    image.src = item.imageUrl;
    image.alt = item.title;
    image.loading = 'lazy';
    image.addEventListener('error', () => fillMediaPlaceholder(media, item.category));
    media.appendChild(image);
  } else {
    fillMediaPlaceholder(media, item.category);
  }

  const top = document.createElement('div');
  top.className = 'card-top';

  const category = document.createElement('span');
  category.className = 'category-tag';
  category.textContent = item.category;

  const badge = document.createElement('span');
  badge.className = getStatusBadgeClass(item.status);
  badge.textContent = item.status;

  top.append(category, badge);

  const title = document.createElement('h4');
  title.className = 'card-title';
  title.textContent = item.title;

  const price = document.createElement('p');
  price.className = 'card-price';
  price.textContent = formatPrice(item.price);

  const description = document.createElement('p');
  description.className = 'card-description';
  description.textContent = item.description;

  const meta = document.createElement('div');
  meta.className = 'card-meta';

  const sellerAndCondition = document.createElement('span');
  sellerAndCondition.textContent = `${item.sellerName} • ${item.condition}`;

  const campusArea = document.createElement('span');
  campusArea.textContent = item.campusArea;

  meta.append(sellerAndCondition, campusArea);

  const cta = document.createElement('span');
  cta.className = 'card-cta';
  cta.textContent = 'View details →';

  card.append(media, top, title, price, description, meta, cta);

  const openDetails = () => openListingModal(item.id);
  card.addEventListener('click', openDetails);
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openDetails();
    }
  });

  return card;
}

function renderDetailModal(listing) {
  currentListing = listing;
  modalErrorEl.hidden = true;
  modalErrorEl.textContent = '';
  modalDeleteConfirmEl.hidden = true;
  modalManageEl.hidden = !canManageListing(listing);

  modalCategoryEl.textContent = listing.category;
  modalStatusEl.className = getStatusBadgeClass(listing.status);
  modalStatusEl.textContent = listing.status;
  modalTitleEl.textContent = listing.title;
  modalPriceEl.textContent = formatPrice(listing.price);
  modalDescriptionEl.textContent = listing.description;
  modalConditionEl.textContent = listing.condition;
  modalSellerEl.textContent = listing.sellerName;
  modalSellerEl.disabled = !listing.sellerId;
  modalSellerEl.classList.toggle('is-link', Boolean(listing.sellerId));
  modalCampusEl.textContent = listing.campusArea;
  modalPostedEl.textContent = formatPostedDate(listing.postedAt);

  if (listing.imageUrl) {
    modalImageEl.src = listing.imageUrl;
    modalImageEl.alt = listing.title;
    modalImageEl.hidden = false;
    modalImagePlaceholderEl.hidden = true;
  } else {
    modalImageEl.hidden = true;
    modalImageEl.removeAttribute('src');
    modalImagePlaceholderEl.hidden = false;
    fillMediaPlaceholder(modalImagePlaceholderEl, listing.category);
  }

  renderInterestControl(listing);
  renderReportControl(listing);

  for (const btn of modalStatusBtns) {
    const isActive = btn.dataset.status === listing.status;
    btn.classList.toggle('is-active', isActive);
    btn.disabled = isActive || !isStatusTransitionAllowed(listing.status, btn.dataset.status);
  }
}

async function openListingModal(listingId) {
  currentListing = null;
  modalErrorEl.hidden = true;
  modalErrorEl.textContent = '';
  modalManageEl.hidden = true;
  modalInterestEl.hidden = true;
  modalReportEl.hidden = true;
  modalDeleteConfirmEl.hidden = true;
  modalTitleEl.textContent = 'Loading item...';
  modalPriceEl.textContent = '';
  modalDescriptionEl.textContent = '';
  modalCategoryEl.textContent = '';
  modalStatusEl.textContent = '';
  modalConditionEl.textContent = '';
  modalSellerEl.textContent = '';
  modalCampusEl.textContent = '';
  modalPostedEl.textContent = '';
  modalImageEl.hidden = true;
  modalImageEl.removeAttribute('src');
  modalImagePlaceholderEl.hidden = false;
  fillMediaPlaceholder(modalImagePlaceholderEl, 'Loading…');

  modalEl.showModal();

  try {
    const response = await fetch(`/api/listings/${encodeURIComponent(listingId)}`);
    if (!response.ok) {
      throw new Error(`Could not load listing (HTTP ${response.status})`);
    }
    const { listing } = await response.json();
    renderDetailModal(listing);
  } catch (error) {
    modalTitleEl.textContent = 'Listing unavailable';
    modalErrorEl.textContent = error.message || 'Failed to load listing details.';
    modalErrorEl.hidden = false;
  }
}

function openFormModal(listing = null) {
  formErrorEl.hidden = true;
  formErrorEl.textContent = '';
  editingListingId = listing ? listing.id : null;

  if (listing) {
    formModalTitleEl.textContent = 'Edit Listing';
    formSubmitBtnEl.textContent = 'Save Changes';
    fieldTitleEl.value = listing.title;
    fieldPriceEl.value = listing.price;
    fieldCategoryEl.value = listing.category;
    fieldConditionEl.value = listing.condition;
    fieldStatusEl.value = listing.status;
    fieldCampusEl.value = listing.campusArea;
    fieldDescriptionEl.value = listing.description;
    fieldImageEl.value = listing.imageUrl || '';
  } else {
    formModalTitleEl.textContent = 'Post New Listing';
    formSubmitBtnEl.textContent = 'Post Listing';
    listingFormEl.reset();
    fieldConditionEl.value = 'Good';
    fieldStatusEl.value = 'Available';
  }

  formModalEl.showModal();
  fieldTitleEl.focus();
}

async function refreshMarketplace() {
  await Promise.all([loadFilterOptions(), loadListings()]);
}

function getInitials(name) {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '?';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderAuthState() {
  const loggedIn = Boolean(currentUser);
  guestActionsEl.hidden = loggedIn;
  userActionsEl.hidden = !loggedIn;
  if (loggedIn) {
    profileBtnEl.textContent = `${getInitials(currentUser.name)} · ${currentUser.name}`;
  }
  const isModerator = loggedIn && currentUser.role === 'admin';
  reportsBtnEl.hidden = !isModerator;
  if (!isModerator) {
    reportsBadgeEl.hidden = true;
  }
  refreshInquiryBadge();
  refreshReportsBadge();
}

async function loadCurrentUser() {
  try {
    const response = await fetch('/api/auth/me');
    const data = await response.json();
    currentUser = response.ok && data.user ? data.user : null;
  } catch {
    currentUser = null;
  }
  renderAuthState();
}

function setAuthMode(mode) {
  authMode = mode === 'register' ? 'register' : 'login';
  const isRegister = authMode === 'register';

  authModalTitleEl.textContent = isRegister ? 'Create your account' : 'Welcome back';
  authSubtitleEl.textContent = isRegister
    ? 'Sign up to start posting and managing listings on campus.'
    : 'Log in to post and manage your listings.';
  authSubmitBtnEl.textContent = isRegister ? 'Create account' : 'Log in';
  authSwitchTextEl.textContent = isRegister ? 'Already have an account?' : 'New here?';
  authSwitchBtnEl.textContent = isRegister ? 'Log in' : 'Create an account';
  authNameFieldEl.hidden = !isRegister;
  authCampusFieldEl.hidden = !isRegister;
  authNameEl.required = isRegister;
  authCampusEl.required = isRegister;
  authPasswordEl.autocomplete = isRegister ? 'new-password' : 'current-password';
  authErrorEl.hidden = true;
  authErrorEl.textContent = '';
}

function openAuthModal(mode = 'login', intent = null) {
  authIntent = intent;
  authFormEl.reset();
  setAuthMode(mode);
  authModalEl.showModal();
  (mode === 'register' ? authNameEl : authEmailEl).focus();
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  authErrorEl.hidden = true;
  authSubmitBtnEl.disabled = true;

  const isRegister = authMode === 'register';
  const body = isRegister
    ? {
        name: authNameEl.value.trim(),
        email: authEmailEl.value.trim(),
        campusArea: authCampusEl.value.trim(),
        password: authPasswordEl.value
      }
    : { email: authEmailEl.value.trim(), password: authPasswordEl.value };

  try {
    const response = await fetch(`/api/auth/${isRegister ? 'register' : 'login'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || `Request failed (HTTP ${response.status})`);
    }

    currentUser = payload.user;
    renderAuthState();
    authModalEl.close();

    if (modalEl.open && currentListing) {
      renderDetailModal(currentListing);
    }

    const intent = authIntent;
    authIntent = null;
    if (intent === 'post') {
      openFormModal();
    } else if (intent === 'interest' && currentListing) {
      openInterestModal(currentListing);
    }
  } catch (error) {
    authErrorEl.textContent = error.message || 'Could not complete request.';
    authErrorEl.hidden = false;
  } finally {
    authSubmitBtnEl.disabled = false;
  }
}

async function logout() {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } catch {
    // Ignore network errors and clear the local session state regardless.
  }
  currentUser = null;
  renderAuthState();
  if (modalEl.open && currentListing) {
    renderDetailModal(currentListing);
  }
}

function formatMemberSince(isoDate) {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(parsed);
}

function createProfileListingButton(listing) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'profile-listing';
  button.addEventListener('click', () => {
    profileModalEl.close();
    openListingModal(listing.id);
  });

  const top = document.createElement('span');
  top.className = 'profile-listing-top';

  const title = document.createElement('span');
  title.className = 'profile-listing-title';
  title.textContent = listing.title;

  const price = document.createElement('span');
  price.className = 'profile-listing-price';
  price.textContent = formatPrice(listing.price);

  top.append(title, price);

  const meta = document.createElement('span');
  meta.className = 'profile-listing-meta';
  meta.textContent = `${listing.category} • ${listing.condition} • ${listing.status}`;

  button.append(top, meta);
  return button;
}

function renderSellerProfile(user, listings) {
  profileUserId = user.id;
  profileEditBtnEl.hidden = !(currentUser && currentUser.id === user.id);
  profileAvatarEl.textContent = getInitials(user.name);
  profileModalTitleEl.textContent = user.name;
  profileMetaEl.textContent = `${user.campusArea} • Member since ${formatMemberSince(user.createdAt)}`;
  profileListingsEl.replaceChildren();

  if (listings.length === 0) {
    profileStateEl.hidden = false;
    profileStateEl.textContent = 'No active listings right now.';
    return;
  }

  profileStateEl.hidden = true;

  const heading = document.createElement('p');
  heading.className = 'profile-listings-heading';
  heading.textContent = `${listings.length} active listing${listings.length === 1 ? '' : 's'}`;

  const fragment = document.createDocumentFragment();
  fragment.appendChild(heading);
  for (const listing of listings) {
    fragment.appendChild(createProfileListingButton(listing));
  }
  profileListingsEl.appendChild(fragment);
}

async function openSellerProfile(sellerId) {
  if (!sellerId) {
    return;
  }

  profileAvatarEl.textContent = '?';
  profileModalTitleEl.textContent = 'Loading profile...';
  profileMetaEl.textContent = '';
  profileStateEl.hidden = false;
  profileStateEl.textContent = 'Loading seller profile...';
  profileListingsEl.replaceChildren();
  profileEditBtnEl.hidden = true;
  profileUserId = null;
  profileModalEl.showModal();

  try {
    const response = await fetch(`/api/users/${encodeURIComponent(sellerId)}`);
    if (!response.ok) {
      throw new Error(`Could not load profile (HTTP ${response.status})`);
    }
    const { user, listings } = await response.json();
    renderSellerProfile(user, Array.isArray(listings) ? listings : []);
  } catch (error) {
    profileModalTitleEl.textContent = 'Profile unavailable';
    profileStateEl.hidden = false;
    profileStateEl.textContent = error.message || 'Could not load seller profile.';
  }
}

function openProfileEditModal() {
  if (!currentUser) {
    return;
  }
  profileEditNameEl.value = currentUser.name;
  profileEditCampusEl.value = currentUser.campusArea;
  profileEditErrorEl.hidden = true;
  profileEditErrorEl.textContent = '';
  profileEditModalEl.showModal();
  profileEditNameEl.focus();
}

async function handleProfileEditSubmit(event) {
  event.preventDefault();
  if (!currentUser) {
    return;
  }

  profileEditErrorEl.hidden = true;
  profileEditSaveBtnEl.disabled = true;

  try {
    const response = await fetch('/api/users/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: profileEditNameEl.value.trim(),
        campusArea: profileEditCampusEl.value.trim()
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || `Could not save profile (HTTP ${response.status})`);
    }

    currentUser = { ...currentUser, ...payload.user };
    renderAuthState();
    profileEditModalEl.close();

    if (profileModalEl.open && profileUserId === currentUser.id) {
      profileAvatarEl.textContent = getInitials(currentUser.name);
      profileModalTitleEl.textContent = currentUser.name;
      profileMetaEl.textContent = `${currentUser.campusArea} • Member since ${formatMemberSince(currentUser.createdAt)}`;
    }

    await refreshMarketplace();
  } catch (error) {
    profileEditErrorEl.textContent = error.message || 'Could not save profile.';
    profileEditErrorEl.hidden = false;
  } finally {
    profileEditSaveBtnEl.disabled = false;
  }
}

async function refreshInquiryBadge() {
  if (!currentUser) {
    messagesBadgeEl.hidden = true;
    return;
  }

  try {
    const response = await fetch('/api/inquiries/count');
    if (!response.ok) {
      return;
    }
    const { count, unread } = await response.json();
    const total = Number(unread != null ? unread : count) || 0;
    messagesBadgeEl.textContent = String(total);
    messagesBadgeEl.hidden = total <= 0;
  } catch {
    // Leave the current badge state if the count cannot be loaded.
  }
}

async function refreshReportsBadge() {
  if (!currentUser || currentUser.role !== 'admin') {
    reportsBadgeEl.hidden = true;
    return;
  }

  try {
    const response = await fetch('/api/reports?status=Open');
    if (!response.ok) {
      return;
    }
    const { count } = await response.json();
    const total = Number(count) || 0;
    reportsBadgeEl.textContent = String(total);
    reportsBadgeEl.hidden = total <= 0;
  } catch {
    // Leave the current badge state if the count cannot be loaded.
  }
}

function openReportModal(listing) {
  if (!listing) {
    return;
  }
  activeReportListing = listing;
  reportListingEl.textContent = `About “${listing.title}”`;
  reportFormEl.reset();
  reportReasonEl.value = 'Other';
  reportErrorEl.hidden = true;
  reportErrorEl.textContent = '';
  reportModalEl.showModal();
  reportReasonEl.focus();
}

async function handleReportSubmit(event) {
  event.preventDefault();
  if (!activeReportListing) {
    return;
  }

  reportErrorEl.hidden = true;
  reportSubmitBtnEl.disabled = true;

  try {
    const response = await fetch(
      `/api/listings/${encodeURIComponent(activeReportListing.id)}/reports`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reason: reportReasonEl.value,
          details: reportDetailsEl.value.trim()
        })
      }
    );
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || `Could not submit report (HTTP ${response.status})`);
    }

    reportModalEl.close();
    reportListingBtnEl.disabled = true;
    reportListingBtnEl.textContent = 'Report submitted';
    await refreshReportsBadge();
  } catch (error) {
    reportErrorEl.textContent = error.message || 'Could not submit report.';
    reportErrorEl.hidden = false;
  } finally {
    reportSubmitBtnEl.disabled = false;
  }
}

async function patchReportStatus(id, status) {
  const response = await fetch(`/api/reports/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || `Could not update report (HTTP ${response.status})`);
  }
  return payload.report;
}

function createReportItem(report) {
  const item = document.createElement('article');
  item.className = 'report-item';

  const top = document.createElement('div');
  top.className = 'report-item-top';

  const title = document.createElement('span');
  title.className = 'report-item-title';
  title.textContent = report.listingTitle;

  const badge = document.createElement('span');
  badge.className = 'report-reason';
  badge.textContent = report.reason;

  top.append(title, badge);

  const meta = document.createElement('span');
  meta.className = 'report-item-meta';
  meta.textContent = `Reported by ${report.reporterName} • ${formatPostedDate(report.createdAt)}`;

  item.append(top, meta);

  if (report.details) {
    const details = document.createElement('p');
    details.className = 'report-item-details';
    details.textContent = report.details;
    item.appendChild(details);
  }

  const actions = document.createElement('div');
  actions.className = 'report-item-actions';

  const view = document.createElement('button');
  view.type = 'button';
  view.className = 'btn-secondary';
  view.textContent = 'View listing';
  view.addEventListener('click', () => {
    reportsModalEl.close();
    openListingModal(report.listingId);
  });

  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.className = 'btn-secondary';
  dismiss.textContent = 'Dismiss report';
  dismiss.addEventListener('click', async () => {
    dismiss.disabled = true;
    try {
      await patchReportStatus(report.id, 'Dismissed');
      await Promise.all([refreshReportsBadge(), loadReports()]);
    } catch (error) {
      reportsStateEl.hidden = false;
      reportsStateEl.textContent = error.message || 'Could not update report.';
    } finally {
      dismiss.disabled = false;
    }
  });

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'btn-danger';
  remove.textContent = 'Remove listing';
  remove.addEventListener('click', async () => {
    if (!window.confirm(`Remove “${report.listingTitle}” permanently?`)) {
      return;
    }
    remove.disabled = true;
    try {
      const response = await fetch(`/api/listings/${encodeURIComponent(report.listingId)}`, {
        method: 'DELETE'
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || `Could not remove listing (HTTP ${response.status})`);
      }
      if (currentListing && currentListing.id === report.listingId) {
        currentListing = null;
        if (modalEl.open) {
          modalEl.close();
        }
      }
      await Promise.all([refreshMarketplace(), refreshReportsBadge(), loadReports()]);
    } catch (error) {
      reportsStateEl.hidden = false;
      reportsStateEl.textContent = error.message || 'Could not remove listing.';
    } finally {
      remove.disabled = false;
    }
  });

  actions.append(view, dismiss, remove);
  item.appendChild(actions);
  return item;
}

function renderReports(reports) {
  reportsListEl.replaceChildren();

  if (reports.length === 0) {
    reportsStateEl.hidden = false;
    reportsStateEl.textContent = 'No open reports. The marketplace looks clean.';
    return;
  }

  reportsStateEl.hidden = true;
  const list = document.createElement('div');
  list.className = 'reports-inner';
  for (const report of reports) {
    list.appendChild(createReportItem(report));
  }
  reportsListEl.appendChild(list);
}

async function loadReports() {
  reportsStateEl.hidden = false;
  reportsStateEl.textContent = 'Loading reports...';
  reportsListEl.replaceChildren();

  try {
    const response = await fetch('/api/reports?status=Open');
    if (!response.ok) {
      throw new Error(`Could not load reports (HTTP ${response.status})`);
    }
    const { reports } = await response.json();
    renderReports(Array.isArray(reports) ? reports : []);
  } catch (error) {
    reportsStateEl.hidden = false;
    reportsStateEl.textContent = error.message || 'Could not load reports.';
  }
}

function openReportsModal() {
  if (!currentUser || currentUser.role !== 'admin') {
    return;
  }
  reportsModalEl.showModal();
  loadReports();
}

function openInterestModal(listing) {
  if (!listing) {
    return;
  }
  interestListingEl.textContent = `About “${listing.title}”`;
  interestFormEl.reset();
  interestErrorEl.hidden = true;
  interestErrorEl.textContent = '';
  interestModalEl.showModal();
  interestMessageEl.focus();
}

async function handleInterestSubmit(event) {
  event.preventDefault();
  if (!currentListing) {
    return;
  }

  interestErrorEl.hidden = true;
  interestSubmitBtnEl.disabled = true;

  try {
    const response = await fetch(
      `/api/listings/${encodeURIComponent(currentListing.id)}/inquiries`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: interestMessageEl.value.trim() })
      }
    );
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || `Could not send message (HTTP ${response.status})`);
    }

    interestModalEl.close();
    await refreshInquiryBadge();
    openMessagesModal();
    if (payload.inquiry) {
      await openThread(payload.inquiry.id);
    }
  } catch (error) {
    interestErrorEl.textContent = error.message || 'Could not send message.';
    interestErrorEl.hidden = false;
  } finally {
    interestSubmitBtnEl.disabled = false;
  }
}

function setInboxView() {
  activeInquiryId = null;
  messagesModalTitleEl.textContent = 'Messages';
  messagesBackBtnEl.hidden = true;
  inboxViewEl.hidden = false;
  threadViewEl.hidden = true;
  replyErrorEl.hidden = true;
}

function setThreadView() {
  messagesBackBtnEl.hidden = false;
  inboxViewEl.hidden = true;
  threadViewEl.hidden = false;
  messagesStateEl.hidden = true;
}

function createInboxItem(item) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'inbox-item';
  button.addEventListener('click', () => openThread(item.id));

  const top = document.createElement('span');
  top.className = 'inbox-item-top';

  const name = document.createElement('span');
  name.className = 'inbox-item-name';
  name.textContent = item.otherPartyName;

  const role = document.createElement('span');
  role.className = `inbox-role is-${item.role}`;
  role.textContent = item.role === 'buyer' ? 'Buying' : 'Selling';

  top.append(name, role);

  const unreadTotal = Number(item.unreadCount) || 0;
  if (unreadTotal > 0) {
    const unread = document.createElement('span');
    unread.className = 'inbox-unread';
    unread.textContent = `${unreadTotal} new`;
    top.appendChild(unread);
  }

  const listing = document.createElement('span');
  listing.className = 'inbox-item-listing';
  listing.textContent = item.listingTitle;

  const preview = document.createElement('span');
  preview.className = 'inbox-item-preview';
  preview.textContent = item.lastMessage || 'No messages yet';

  const meta = document.createElement('span');
  meta.className = 'inbox-item-meta';
  const total = Number(item.messageCount) || 0;
  meta.textContent = `${total} message${total === 1 ? '' : 's'} • ${formatPostedDate(item.updatedAt)}`;

  button.append(top, listing, preview, meta);
  return button;
}

function renderInbox(inquiries) {
  inboxViewEl.replaceChildren();

  if (inquiries.length === 0) {
    messagesStateEl.hidden = false;
    messagesStateEl.textContent = 'No messages yet. Express interest in a listing to start a conversation.';
    return;
  }

  messagesStateEl.hidden = true;
  const list = document.createElement('div');
  list.className = 'inbox-list';
  for (const item of inquiries) {
    list.appendChild(createInboxItem(item));
  }
  inboxViewEl.appendChild(list);
}

async function loadInbox() {
  messagesStateEl.hidden = false;
  messagesStateEl.textContent = 'Loading messages...';
  inboxViewEl.replaceChildren();

  try {
    const response = await fetch('/api/inquiries');
    if (!response.ok) {
      throw new Error(`Could not load messages (HTTP ${response.status})`);
    }
    const { inquiries } = await response.json();
    renderInbox(Array.isArray(inquiries) ? inquiries : []);
    await refreshInquiryBadge();
  } catch (error) {
    messagesStateEl.hidden = false;
    messagesStateEl.textContent = error.message || 'Could not load messages.';
  }
}

function renderThread({ inquiry, messages }) {
  activeInquiryId = inquiry.id;
  messagesModalTitleEl.textContent = inquiry.otherPartyName;
  threadListingEl.textContent = `About: ${inquiry.listingTitle}`;
  threadMessagesEl.replaceChildren();

  const fragment = document.createDocumentFragment();
  for (const message of messages) {
    const isMe = currentUser && message.senderId === currentUser.id;
    const row = document.createElement('div');
    row.className = `thread-message ${isMe ? 'is-me' : 'is-them'}`;

    const bubble = document.createElement('p');
    bubble.className = 'thread-bubble';
    bubble.textContent = message.body;

    const meta = document.createElement('span');
    meta.className = 'thread-meta';
    meta.textContent = `${isMe ? 'You' : message.senderName} • ${formatPostedDate(message.createdAt)}`;

    row.append(bubble, meta);
    fragment.appendChild(row);
  }

  threadMessagesEl.appendChild(fragment);
  threadMessagesEl.scrollTop = threadMessagesEl.scrollHeight;
  replyMessageEl.focus();
}

async function openThread(inquiryId) {
  if (!inquiryId) {
    return;
  }

  setThreadView();
  threadListingEl.textContent = 'Loading conversation...';
  threadMessagesEl.replaceChildren();
  replyErrorEl.hidden = true;
  replyMessageEl.value = '';

  try {
    const response = await fetch(`/api/inquiries/${encodeURIComponent(inquiryId)}`);
    if (!response.ok) {
      throw new Error(`Could not load conversation (HTTP ${response.status})`);
    }
    const data = await response.json();
    renderThread(data);
    await refreshInquiryBadge();
  } catch (error) {
    threadListingEl.textContent = error.message || 'Could not load conversation.';
  }
}

function openMessagesModal() {
  if (!currentUser) {
    openAuthModal('login');
    return;
  }
  messagesModalEl.showModal();
  setInboxView();
  loadInbox();
}

async function handleReplySubmit(event) {
  event.preventDefault();
  if (!activeInquiryId) {
    return;
  }

  replyErrorEl.hidden = true;
  replySubmitBtnEl.disabled = true;

  try {
    const response = await fetch(`/api/inquiries/${encodeURIComponent(activeInquiryId)}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: replyMessageEl.value.trim() })
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || `Could not send reply (HTTP ${response.status})`);
    }

    replyMessageEl.value = '';
    await openThread(activeInquiryId);
    await refreshInquiryBadge();
  } catch (error) {
    replyErrorEl.textContent = error.message || 'Could not send reply.';
    replyErrorEl.hidden = false;
  } finally {
    replySubmitBtnEl.disabled = false;
  }
}

async function checkApiHealth() {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    apiStatusEl.textContent = `API Online (Brick ${data.brick})`;
    apiStatusEl.classList.add('is-online');
  } catch {
    apiStatusEl.textContent = 'API Offline';
    apiStatusEl.classList.add('is-offline');
  }
}

function populateSelectOptions(selectEl, values, defaultLabel) {
  const previousValue = selectEl.value;
  const defaultOpt = document.createElement('option');
  defaultOpt.value = 'all';
  defaultOpt.textContent = defaultLabel;

  const options = [defaultOpt];
  for (const val of values) {
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = val;
    options.push(opt);
  }
  selectEl.replaceChildren(...options);
  selectEl.value = values.includes(previousValue) ? previousValue : 'all';
}

function populateCategorySuggestions(categories) {
  const merged = Array.from(new Set([...DEFAULT_CATEGORIES, ...categories])).sort();
  const options = merged.map((category) => {
    const opt = document.createElement('option');
    opt.value = category;
    return opt;
  });
  categorySuggestionsEl.replaceChildren(...options);
}

async function loadFilterOptions() {
  try {
    const response = await fetch('/api/listings/filters');
    if (!response.ok) {
      return;
    }
    const { categories = [], conditions = [], statuses = [] } = await response.json();
    populateSelectOptions(categorySelectEl, categories, 'All categories');
    populateSelectOptions(conditionSelectEl, conditions, 'Any condition');
    populateSelectOptions(statusSelectEl, statuses, 'All statuses');
    populateCategorySuggestions(categories);
  } catch {
    // Keep default options if filter options fail to load.
  }
}

function buildQueryParams() {
  const params = new URLSearchParams();
  const q = searchInputEl.value.trim();
  const category = categorySelectEl.value;
  const condition = conditionSelectEl.value;
  const status = statusSelectEl.value;
  const sort = sortSelectEl.value;
  const minPrice = minPriceInputEl.value.trim();
  const maxPrice = maxPriceInputEl.value.trim();

  if (q) params.set('q', q);
  if (category && category !== 'all') params.set('category', category);
  if (condition && condition !== 'all') params.set('condition', condition);
  if (status && status !== 'all') params.set('status', status);
  if (sort) params.set('sort', sort);
  if (minPrice !== '') params.set('minPrice', minPrice);
  if (maxPrice !== '') params.set('maxPrice', maxPrice);

  return params;
}

async function loadListings() {
  const requestToken = ++latestLoadToken;

  try {
    const params = buildQueryParams();
    const queryString = params.toString();
    const url = queryString ? `/api/listings?${queryString}` : '/api/listings';

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch listings (HTTP ${response.status})`);
    }

    const data = await response.json();
    if (requestToken !== latestLoadToken) {
      return;
    }

    const listings = Array.isArray(data.listings) ? data.listings : [];

    listingsCountEl.textContent = `${listings.length} item${listings.length === 1 ? '' : 's'}`;

    if (listings.length === 0) {
      listingsGridEl.hidden = true;
      listingsStateEl.hidden = false;
      listingsStateEl.classList.remove('is-error');
      listingsStateEl.textContent = queryString
        ? 'No listings match your current search or filters.'
        : 'No listings available yet.';
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const item of listings) {
      fragment.appendChild(createListingCard(item));
    }

    listingsGridEl.replaceChildren(fragment);
    listingsStateEl.hidden = true;
    listingsGridEl.hidden = false;
  } catch (error) {
    if (requestToken !== latestLoadToken) {
      return;
    }
    listingsGridEl.hidden = true;
    listingsStateEl.hidden = false;
    listingsStateEl.textContent = error.message || 'Could not load listings.';
    listingsStateEl.classList.add('is-error');
  }
}

filtersFormEl.addEventListener('submit', (event) => {
  event.preventDefault();
  clearTimeout(searchDebounceTimer);
  loadListings();
});

searchInputEl.addEventListener('input', () => {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(loadListings, 250);
});

categorySelectEl.addEventListener('change', loadListings);
conditionSelectEl.addEventListener('change', loadListings);
statusSelectEl.addEventListener('change', loadListings);
sortSelectEl.addEventListener('change', loadListings);
minPriceInputEl.addEventListener('input', () => {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(loadListings, 300);
});
maxPriceInputEl.addEventListener('input', () => {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(loadListings, 300);
});

clearFiltersBtnEl.addEventListener('click', () => {
  clearTimeout(searchDebounceTimer);
  searchInputEl.value = '';
  categorySelectEl.value = 'all';
  conditionSelectEl.value = 'all';
  statusSelectEl.value = 'all';
  sortSelectEl.value = 'newest';
  minPriceInputEl.value = '';
  maxPriceInputEl.value = '';
  loadListings();
});

modalCloseBtnEl.addEventListener('click', () => modalEl.close());
modalEl.addEventListener('click', (event) => {
  if (event.target === modalEl) {
    modalEl.close();
  }
});

for (const btn of modalStatusBtns) {
  btn.addEventListener('click', async () => {
    if (!currentListing) {
      return;
    }
    const nextStatus = btn.dataset.status;
    modalErrorEl.hidden = true;
    for (const statusBtn of modalStatusBtns) {
      statusBtn.disabled = true;
    }

    try {
      const response = await fetch(`/api/listings/${encodeURIComponent(currentListing.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || `Failed to update status (HTTP ${response.status})`);
      }
      renderDetailModal(payload.listing);
      await refreshMarketplace();
    } catch (error) {
      modalErrorEl.textContent = error.message || 'Could not update listing status.';
      modalErrorEl.hidden = false;
      renderDetailModal(currentListing);
    }
  });
}

modalEditBtnEl.addEventListener('click', () => {
  if (currentListing) {
    openFormModal(currentListing);
  }
});

modalDeleteBtnEl.addEventListener('click', () => {
  modalDeleteConfirmEl.hidden = false;
});

modalDeleteCancelEl.addEventListener('click', () => {
  modalDeleteConfirmEl.hidden = true;
});

modalDeleteYesEl.addEventListener('click', async () => {
  if (!currentListing) {
    return;
  }
  modalErrorEl.hidden = true;
  modalDeleteYesEl.disabled = true;

  try {
    const response = await fetch(`/api/listings/${encodeURIComponent(currentListing.id)}`, {
      method: 'DELETE'
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || `Failed to delete listing (HTTP ${response.status})`);
    }
    currentListing = null;
    modalEl.close();
    await refreshMarketplace();
  } catch (error) {
    modalErrorEl.textContent = error.message || 'Could not delete listing.';
    modalErrorEl.hidden = false;
  } finally {
    modalDeleteYesEl.disabled = false;
  }
});

openCreateBtnEl.addEventListener('click', () => {
  if (!currentUser) {
    openAuthModal('login', 'post');
    return;
  }
  openFormModal();
});
formModalCloseBtnEl.addEventListener('click', () => formModalEl.close());
formCancelBtnEl.addEventListener('click', () => formModalEl.close());
formModalEl.addEventListener('click', (event) => {
  if (event.target === formModalEl) {
    formModalEl.close();
  }
});

modalSellerEl.addEventListener('click', () => {
  if (currentListing && currentListing.sellerId) {
    openSellerProfile(currentListing.sellerId);
  }
});

loginBtnEl.addEventListener('click', () => openAuthModal('login'));
registerBtnEl.addEventListener('click', () => openAuthModal('register'));
logoutBtnEl.addEventListener('click', logout);
profileBtnEl.addEventListener('click', () => {
  if (currentUser) {
    openSellerProfile(currentUser.id);
  }
});

authFormEl.addEventListener('submit', handleAuthSubmit);
authCloseBtnEl.addEventListener('click', () => authModalEl.close());
authCancelBtnEl.addEventListener('click', () => authModalEl.close());
authSwitchBtnEl.addEventListener('click', () => {
  setAuthMode(authMode === 'register' ? 'login' : 'register');
});
authModalEl.addEventListener('click', (event) => {
  if (event.target === authModalEl) {
    authModalEl.close();
  }
});

profileCloseBtnEl.addEventListener('click', () => profileModalEl.close());
profileModalEl.addEventListener('click', (event) => {
  if (event.target === profileModalEl) {
    profileModalEl.close();
  }
});

profileEditBtnEl.addEventListener('click', openProfileEditModal);
profileEditFormEl.addEventListener('submit', handleProfileEditSubmit);
profileEditCloseBtnEl.addEventListener('click', () => profileEditModalEl.close());
profileEditCancelBtnEl.addEventListener('click', () => profileEditModalEl.close());
profileEditModalEl.addEventListener('click', (event) => {
  if (event.target === profileEditModalEl) {
    profileEditModalEl.close();
  }
});

modalImageEl.addEventListener('error', () => {
  modalImageEl.hidden = true;
  modalImagePlaceholderEl.hidden = false;
  fillMediaPlaceholder(modalImagePlaceholderEl, (currentListing && currentListing.category) || 'No photo');
});

expressInterestBtnEl.addEventListener('click', () => {
  if (!currentListing) {
    return;
  }
  if (!currentUser) {
    openAuthModal('login', 'interest');
    return;
  }
  openInterestModal(currentListing);
});
interestFormEl.addEventListener('submit', handleInterestSubmit);
interestCloseBtnEl.addEventListener('click', () => interestModalEl.close());
interestCancelBtnEl.addEventListener('click', () => interestModalEl.close());
interestModalEl.addEventListener('click', (event) => {
  if (event.target === interestModalEl) {
    interestModalEl.close();
  }
});

messagesBtnEl.addEventListener('click', () => openMessagesModal());
messagesBackBtnEl.addEventListener('click', () => {
  setInboxView();
  loadInbox();
});
messagesCloseBtnEl.addEventListener('click', () => messagesModalEl.close());
messagesModalEl.addEventListener('click', (event) => {
  if (event.target === messagesModalEl) {
    messagesModalEl.close();
  }
});
replyFormEl.addEventListener('submit', handleReplySubmit);

reportListingBtnEl.addEventListener('click', () => openReportModal(currentListing));
reportFormEl.addEventListener('submit', handleReportSubmit);
reportCloseBtnEl.addEventListener('click', () => reportModalEl.close());
reportCancelBtnEl.addEventListener('click', () => reportModalEl.close());
reportModalEl.addEventListener('click', (event) => {
  if (event.target === reportModalEl) {
    reportModalEl.close();
  }
});

reportsBtnEl.addEventListener('click', openReportsModal);
reportsCloseBtnEl.addEventListener('click', () => reportsModalEl.close());
reportsModalEl.addEventListener('click', (event) => {
  if (event.target === reportsModalEl) {
    reportsModalEl.close();
  }
});

listingFormEl.addEventListener('submit', async (event) => {
  event.preventDefault();
  formErrorEl.hidden = true;
  formSubmitBtnEl.disabled = true;

  const isEditing = Boolean(editingListingId);
  const url = isEditing
    ? `/api/listings/${encodeURIComponent(editingListingId)}`
    : '/api/listings';
  const method = isEditing ? 'PATCH' : 'POST';

  const body = {
    title: fieldTitleEl.value.trim(),
    price: Number(fieldPriceEl.value),
    category: fieldCategoryEl.value.trim(),
    condition: fieldConditionEl.value,
    status: fieldStatusEl.value,
    campusArea: fieldCampusEl.value.trim(),
    description: fieldDescriptionEl.value.trim(),
    imageUrl: fieldImageEl.value.trim()
  };

  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || `Request failed (HTTP ${response.status})`);
    }

    formModalEl.close();
    if (modalEl.open && currentListing && currentListing.id === payload.listing.id) {
      renderDetailModal(payload.listing);
    }
    await refreshMarketplace();
  } catch (error) {
    formErrorEl.textContent = error.message || 'Could not save listing.';
    formErrorEl.hidden = false;
  } finally {
    formSubmitBtnEl.disabled = false;
  }
});

checkApiHealth();
loadCurrentUser();
loadFilterOptions();
loadListings();
