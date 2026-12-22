// start Variables
var STORAGE_KEY = "contacthub_contacts_v1";
var GROUP_NAMES = {
  family: "Family",
  friends: "Friends",
  work: "Work",
  school: "School",
  other: "Other"
};

var DEFAULT_CONTACTS = [
  {
    id: 1,
    name: "Ahmed Tarek",
    phone: "01012345678",
    email: "ahmed.tarek@mail.com",
    address: "Dokki, Giza",
    group: "work",
    notes: "Product designer - Available Sun-Thu",
    favorite: true,
    emergency: false,
    photo: ""
  },
  {
    id: 2,
    name: "Nourhan Khaled",
    phone: "01123456789",
    email: "nourhan.khaled@mail.com",
    address: "Heliopolis, Cairo",
    group: "family",
    notes: "Sister - Prefers WhatsApp calls",
    favorite: false,
    emergency: true,
    photo: ""
  }
];

var contacts = [];
var currentTab = "all";
var currentGroup = "";
var searchText = "";
var editingId = null;
var photoData = "";

// end Variables

// start DOM Elements

var contactsGrid = document.getElementById("contactsGrid");
var emptyState = document.getElementById("emptyState");
var listTitle = document.getElementById("listTitle");
var listSubtitle = document.getElementById("listSubtitle");

var searchInput = document.getElementById("searchInput");
var groupFilter = document.getElementById("groupFilter");
var tabButtons = document.querySelectorAll("[data-tab]");
var addBtn = document.getElementById("addBtn");

var modalElement = document.getElementById("contactModal");
var contactModal = new bootstrap.Modal(modalElement);
var modalTitle = document.getElementById("modalTitle");
var contactForm = document.getElementById("contactForm");

var nameInput = document.getElementById("name");
var phoneInput = document.getElementById("phone");
var emailInput = document.getElementById("email");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var favoriteInput = document.getElementById("favorite");
var emergencyInput = document.getElementById("emergency");

var nameError = document.getElementById("nameError");
var phoneError = document.getElementById("phoneError");
var emailError = document.getElementById("emailError");

var photoInput = document.getElementById("photoInput");
var photoPreview = document.getElementById("photoPreview");
var removePhotoBtn = document.getElementById("removePhotoBtn");

var profileImg = document.getElementById("profileImg");
var profileFallback = document.getElementById("profileFallback");

// end DOM Elements

// start Storage
function cloneContacts(list) {
  return JSON.parse(JSON.stringify(list));
}

function loadContacts() {
  var saved = localStorage.getItem(STORAGE_KEY);

  if (saved === null) {
    return cloneContacts(DEFAULT_CONTACTS);
  }

  try {
    var list = JSON.parse(saved);
    if (Array.isArray(list)) {
      return list;
    }
    return cloneContacts(DEFAULT_CONTACTS);
  } catch (error) {
    return cloneContacts(DEFAULT_CONTACTS);
  }
}

function saveContacts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}
// end Storage

// start Helpers

function escapeHTML(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getInitials(name) {
  var words = String(name || "").trim().split(/\s+/);
  var letters = "";

  for (var i = 0; i < words.length && letters.length < 2; i++) {
    if (words[i] !== "") {
      letters = letters + words[i][0].toUpperCase();
    }
  }
  return letters || "?";
}

function showToast(message) {
  Swal.fire({
    toast: true,
    position: "top-end",
    icon: "success",
    title: message,
    showConfirmButton: false,
    timer: 2000
  });
}

function findContactIndex(id) {
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].id === id) {
      return i;
    }
  }
  return -1;
}
// end Helpers


// start Rendering
function getVisibleContacts() {
  var visible = [];
  var search = searchText.trim().toLowerCase();

  for (var i = 0; i < contacts.length; i++) {
    var contact = contacts[i];

    if (currentTab === "favorites" && !contact.favorite) continue;
    if (currentTab === "emergency" && !contact.emergency) continue;

    if (currentGroup !== "" && contact.group !== currentGroup) continue;

    if (search !== "") {
      var inName = String(contact.name || "").toLowerCase().indexOf(search) !== -1;
      var inPhone = String(contact.phone || "").indexOf(search) !== -1;
      var inEmail = String(contact.email || "").toLowerCase().indexOf(search) !== -1;

      if (!inName && !inPhone && !inEmail) continue;
    }

    visible.push(contact);
  }

  return visible;
}

function createCardHTML(contact) {
  var name = escapeHTML(contact.name);
  var phone = escapeHTML(contact.phone);
  var email = escapeHTML(contact.email);
  var address = escapeHTML(contact.address);
  var notes = escapeHTML(contact.notes);

  var groupKey = GROUP_NAMES[contact.group] ? contact.group : "other";
  var emailText = email || "No email added";
  var addressText = address || "No address provided";
  var notesText = notes || "No notes added yet";

  var avatar = contact.photo
    ? '<img src="' + contact.photo + '" alt="' + name + '" class="avatar object-fit-cover">'
    : '<div class="avatar d-flex align-items-center justify-content-center fw-bold fs-5">' + getInitials(contact.name) + '</div>';

  var badges = "";
  if (contact.favorite) {
    badges += '<span class="avatar-badge ' + (contact.emergency ? "top " : "") + 'badge-fav rounded-circle d-flex align-items-center justify-content-center text-white"><i class="fa-solid fa-star"></i></span>';
  }
  if (contact.emergency) {
    badges += '<span class="avatar-badge badge-emg rounded-circle d-flex align-items-center justify-content-center text-white"><i class="fa-solid fa-heart-pulse"></i></span>';
  }

  var mailButton = email
    ? '<a href="mailto:' + email + '" class="btn act act-mail" title="Send email"><i class="fa-solid fa-envelope"></i></a>'
    : '<span class="btn act act-mail disabled" title="No email"><i class="fa-solid fa-envelope"></i></span>';

  return `
    <div class="col-12 col-md-6 col-xl-4">
      <article class="contact-card card h-100" data-id="${contact.id}">
        <div class="card-body">
          <div class="d-flex align-items-center gap-3 mb-3">
            <div class="position-relative flex-shrink-0">${avatar}${badges}</div>
            <div class="min-w-0">
              <h3 class="fs-6 fw-bold mb-1 text-break" dir="auto">${name}</h3>
              <a href="tel:${phone}" class="ico-row d-inline-flex align-items-center gap-2 text-secondary text-decoration-none small" dir="ltr">
                <span class="ico ico-call rounded-2 d-flex align-items-center justify-content-center"><i class="fa-solid fa-phone"></i></span>
                <span>${phone}</span>
              </a>
            </div>
          </div>

          <ul class="list-unstyled d-flex flex-column gap-2 mb-3 small">
            <li class="ico-row d-flex align-items-center gap-2">
              <span class="ico ico-mail rounded-2 d-flex align-items-center justify-content-center flex-shrink-0"><i class="fa-solid fa-envelope"></i></span>
              <span class="text-break">${emailText}</span>
            </li>
            <li class="ico-row d-flex align-items-center gap-2">
              <span class="ico ico-loc rounded-2 d-flex align-items-center justify-content-center flex-shrink-0"><i class="fa-solid fa-location-dot"></i></span>
              <span class="text-break" dir="auto">${addressText}</span>
            </li>
          </ul>

          <div class="bg-body-tertiary rounded-3 px-3 py-2 mb-3 small text-secondary">
            <div class="line-clamp-2" dir="auto">${notesText}</div>
          </div>

          <div class="d-flex flex-wrap gap-2">
            <span class="tag tag-${groupKey} badge rounded-pill">${GROUP_NAMES[groupKey]}</span>
            ${contact.emergency ? '<span class="tag tag-emergency badge rounded-pill"><i class="fa-solid fa-heart-pulse"></i> Emergency</span>' : ""}
          </div>
        </div>

        <div class="card-footer bg-body-tertiary d-flex justify-content-between p-3">
          <div class="d-flex gap-2">
            <a href="tel:${phone}" class="btn act act-call" title="Call"><i class="fa-solid fa-phone"></i></a>
            ${mailButton}
          </div>
          <div class="d-flex gap-2">
            <button type="button" class="btn act act-fav ${contact.favorite ? "on" : ""}" data-action="favorite" title="Favorite"><i class="${contact.favorite ? "fa-solid" : "fa-regular"} fa-star"></i></button>
            <button type="button" class="btn act act-emg ${contact.emergency ? "on" : ""}" data-action="emergency" title="Emergency"><i class="fa-solid fa-heart-pulse"></i></button>
            <button type="button" class="btn act act-edit" data-action="edit" title="Edit"><i class="fa-solid fa-pen"></i></button>
            <button type="button" class="btn act act-del" data-action="delete" title="Delete"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>
      </article>
    </div>
  `;
}

function updateCounts() {
  var favoriteCount = 0;
  var emergencyCount = 0;

  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite) favoriteCount++;
    if (contacts[i].emergency) emergencyCount++;
  }

  document.getElementById("countAll").textContent = contacts.length;
  document.getElementById("countFav").textContent = favoriteCount;
  document.getElementById("countEmg").textContent = emergencyCount;
}

function updateHeading(visibleCount) {
  if (currentTab === "favorites") {
    listTitle.textContent = "Favorite Contacts";
  } else if (currentTab === "emergency") {
    listTitle.textContent = "Emergency Contacts";
  } else {
    listTitle.textContent = "All Contacts";
  }

  listSubtitle.textContent = "Showing " + visibleCount + " of " + contacts.length + " contacts";
}

function showContacts() {
  var visible = getVisibleContacts();
  var html = "";

  for (var i = 0; i < visible.length; i++) {
    html = html + createCardHTML(visible[i]);
  }

  contactsGrid.innerHTML = html;
  emptyState.hidden = visible.length > 0;

  updateCounts();
  updateHeading(visible.length);
}
// end Rendering


// start Modal (Add / Edit)
function clearErrors() {
  nameInput.classList.remove("is-invalid");
  phoneInput.classList.remove("is-invalid");
  emailInput.classList.remove("is-invalid");
}

function showPhotoPreview() {
  if (photoData !== "") {
    photoPreview.innerHTML = '<img src="' + photoData + '" alt="Preview" class="w-100 h-100 object-fit-cover">';
    removePhotoBtn.hidden = false;
  } else {
    photoPreview.innerHTML = '<i class="fa-solid fa-user"></i>';
    removePhotoBtn.hidden = true;
  }
}

function resetForm() {
  contactForm.reset();
  clearErrors();
  editingId = null;
  photoData = "";
  showPhotoPreview();
}

function openAddModal() {
  resetForm();
  modalTitle.textContent = "Add New Contact";
  contactModal.show();
}

function openEditModal(id) {
  var index = findContactIndex(id);
  if (index === -1) return;

  var contact = contacts[index];

  resetForm();
  editingId = id;
  modalTitle.textContent = "Edit Contact";

  nameInput.value = contact.name;
  phoneInput.value = contact.phone;
  emailInput.value = contact.email || "";
  addressInput.value = contact.address || "";
  groupInput.value = contact.group || "";
  notesInput.value = contact.notes || "";
  favoriteInput.checked = Boolean(contact.favorite);
  emergencyInput.checked = Boolean(contact.emergency);

  photoData = contact.photo || "";
  showPhotoPreview();

  contactModal.show();
}
// end Modal (Add / Edit)


// start Validation
function showError(input, errorBox, message) {
  input.classList.add("is-invalid");
  errorBox.textContent = message;
}

function phoneExists(phone) {
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].phone === phone && contacts[i].id !== editingId) {
      return true;
    }
  }
  return false;
}

function validateForm(name, phone, email) {
  var isValid = true;
  clearErrors();

  var nameRule = /^[A-Za-z\u0600-\u06FF ]{3,}$/;
  if (!nameRule.test(name)) {
    showError(nameInput, nameError, "Name must be at least 3 letters (letters only).");
    isValid = false;
  }

  var phoneRule = /^01[0125][0-9]{8}$/;
  if (!phoneRule.test(phone)) {
    showError(phoneInput, phoneError, "Enter a valid Egyptian number, e.g. 01012345678");
    isValid = false;
  } else if (phoneExists(phone)) {
    showError(phoneInput, phoneError, "This phone number already exists.");
    isValid = false;
  }

  var emailRule = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (email !== "" && !emailRule.test(email)) {
    showError(emailInput, emailError, "Enter a valid email, e.g. name@example.com");
    isValid = false;
  }

  return isValid;
}
// end Validation


// start Save (Add / Update)
function saveContact(event) {
  event.preventDefault();

  var name = nameInput.value.trim();
  var phone = phoneInput.value.replace(/[\s-]/g, "");
  var email = emailInput.value.trim();

  if (!validateForm(name, phone, email)) {
    return;
  }

  var group = groupInput.value;
  if (group === "") group = "other";

  var contactData = {
    name: name,
    phone: phone,
    email: email,
    address: addressInput.value.trim(),
    group: group,
    notes: notesInput.value.trim(),
    favorite: favoriteInput.checked,
    emergency: emergencyInput.checked,
    photo: photoData
  };

  if (editingId !== null) {
    var index = findContactIndex(editingId);
    if (index !== -1) {
      contactData.id = editingId;
      contacts[index] = contactData;

      Swal.fire({
        icon: "success",
        title: "Updated!",
        text: "Contact updated successfully.",
        timer: 1800,
        showConfirmButton: false
      });
    }
  } else {
    contactData.id = Date.now();
    contacts.unshift(contactData);

    Swal.fire({
      icon: "success",
      title: "Added!",
      text: "Contact added successfully.",
      timer: 1800,
      showConfirmButton: false
    });
  }

  saveContacts();
  contactModal.hide();
  showContacts();
}
// end Save (Add / Update)


// start Delete
function deleteContact(id) {
  var index = findContactIndex(id);
  if (index === -1) return;

  var contact = contacts[index];

  Swal.fire({
    icon: "warning",
    title: "Delete Contact?",
    text: "Are you sure you want to delete " + contact.name + "?",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel"
  }).then(function (result) {
    if (result.isConfirmed) {
      contacts.splice(index, 1);
      saveContacts();
      showContacts();

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "The contact has been removed.",
        timer: 1500,
        showConfirmButton: false
      });
    }
  });
}
// end Delete

// start Favorites and Emergency
function toggleFavorite(id) {
  var index = findContactIndex(id);
  if (index === -1) return;

  contacts[index].favorite = !contacts[index].favorite;
  saveContacts();
  showContacts();

  showToast(contacts[index].favorite ? "Added to favorites" : "Removed from favorites");
}

function toggleEmergency(id) {
  var index = findContactIndex(id);
  if (index === -1) return;

  contacts[index].emergency = !contacts[index].emergency;
  saveContacts();
  showContacts();

  showToast(contacts[index].emergency ? "Added to emergency" : "Removed from emergency");
}
// end Favorites and Emergency


// start Photo
function resizeImage(imageSource) {
  var image = new Image();

  image.onload = function () {
    var size = 160;
    var canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;

    var side = Math.min(image.width, image.height);
    var x = (image.width - side) / 2;
    var y = (image.height - side) / 2;

    canvas.getContext("2d").drawImage(image, x, y, side, side, 0, 0, size, size);

    photoData = canvas.toDataURL("image/jpeg", 0.8);
    showPhotoPreview();
  };

  image.src = imageSource;
}

function choosePhoto() {
  var file = photoInput.files[0];
  if (!file) return;

  var reader = new FileReader();
  reader.onload = function () {
    resizeImage(reader.result);
  };
  reader.readAsDataURL(file);

  photoInput.value = "";
}

function removePhoto() {
  photoData = "";
  showPhotoPreview();
}
// end Photo


// start Events
contactsGrid.addEventListener("click", function (event) {
  var button = event.target.closest("[data-action]");
  if (!button) return;

  var card = button.closest(".contact-card");
  if (!card) return;
  var id = Number(card.dataset.id);
  var action = button.dataset.action;

  if (action === "favorite") toggleFavorite(id);
  if (action === "emergency") toggleEmergency(id);
  if (action === "edit") openEditModal(id);
  if (action === "delete") deleteContact(id);
});

searchInput.addEventListener("input", function () {
  searchText = searchInput.value;
  showContacts();
});

groupFilter.addEventListener("change", function () {
  currentGroup = groupFilter.value;
  showContacts();
});

for (var i = 0; i < tabButtons.length; i++) {
  tabButtons[i].addEventListener("click", function () {
    for (var j = 0; j < tabButtons.length; j++) {
      tabButtons[j].classList.remove("active");
    }
    this.classList.add("active");

    currentTab = this.dataset.tab;
    showContacts();
  });
}

addBtn.addEventListener("click", openAddModal);
contactForm.addEventListener("submit", saveContact);
modalElement.addEventListener("hidden.bs.modal", resetForm);

photoInput.addEventListener("change", choosePhoto);
removePhotoBtn.addEventListener("click", removePhoto);

nameInput.addEventListener("input", clearErrors);
phoneInput.addEventListener("input", clearErrors);
emailInput.addEventListener("input", clearErrors);
// end Events


// start Init
function showProfileFallback() {
  profileImg.classList.add("d-none");
  profileFallback.classList.remove("d-none");
  profileFallback.classList.add("d-flex");
}

profileImg.addEventListener("error", showProfileFallback);
if (profileImg.complete && profileImg.naturalWidth === 0) {
  showProfileFallback();
}

contacts = loadContacts();
if (localStorage.getItem(STORAGE_KEY) === null) {
  saveContacts();
}
showContacts();
// end Init