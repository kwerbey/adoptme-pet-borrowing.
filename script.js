/* Pet data. These numbers must match the pet cards in index.html */
const pets = {
  "shadow-dragon": { name: "Shadow Dragon", fee: 50, collateral: 200 },
  "frost-dragon": { name: "Frost Dragon", fee: 40, collateral: 150 },
  "bat-dragon": { name: "Bat Dragon", fee: 35, collateral: 120 },
  "owl": { name: "Owl", fee: 15, collateral: 60 }
};

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

/* Get the page elements we need */
const form = document.getElementById("borrow-form");
const usernameInput = document.getElementById("username");
const petSelect = document.getElementById("pet");
const durationSelect = document.getElementById("duration");
const startDateInput = document.getElementById("start-date");
const returnDateInput = document.getElementById("return-date");
const purposeSelect = document.getElementById("purpose");
const agreeCheckbox = document.getElementById("agree");

const feeDisplay = document.getElementById("fee-display");
const collateralDisplay = document.getElementById("collateral-display");

const errorBox = document.getElementById("error-box");
const errorList = document.getElementById("error-list");
const confirmationBox = document.getElementById("confirmation-box");

const serverButton = document.getElementById("server-button");
const serverNote = document.getElementById("server-note");
const clearButton = document.getElementById("clear-button");


/* Date helper functions */

// Turns "2026-12-10" into a number of days since 1970.
// Using UTC avoids timezone and daylight saving bugs.
function dateToDays(dateString) {
  const parts = dateString.split("-");
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  return Date.UTC(year, month - 1, day) / 86400000;
}

// Turns a number of days back into "YYYY-MM-DD"
function daysToDateString(days) {
  const date = new Date(days * 86400000);
  return date.toISOString().slice(0, 10);
}

// Turns "2026-12-10" into "December 10, 2026"
function formatDate(dateString) {
  const parts = dateString.split("-");
  const year = parts[0];
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  return monthNames[month - 1] + " " + day + ", " + year;
}

// Gets today's date (from the user's computer) as "YYYY-MM-DD"
function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}


/* Pet selection and price display */

// Shows the fee and collateral of the selected pet
function updatePrices() {
  const selectedPet = pets[petSelect.value];

  if (selectedPet) {
    feeDisplay.textContent = selectedPet.fee + "coins";
    collateralDisplay.textContent = selectedPet.collateral + "coins";
  } else {
    feeDisplay.textContent = "Select a pet";
    collateralDisplay.textContent = "Select a pet";
  }
}

// Update prices whenever the dropdown changes
petSelect.addEventListener("change", updatePrices);

// "Borrow This Pet" buttons: select the pet in the form and scroll to it
const borrowButtons = document.querySelectorAll(".borrow-button");

borrowButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    petSelect.value = button.dataset.pet;
    updatePrices();
    document.getElementById("request").scrollIntoView({ behavior: "smooth" });
    usernameInput.focus({ preventScroll: true });
  });
});


/* Form validation */

// Checks the form and returns a list of error messages (empty list = valid)
function validateForm() {
  const errors = [];

  const username = usernameInput.value.trim();
  const startDate = startDateInput.value;
  const returnDate = returnDateInput.value;
  const duration = durationSelect.value;

  // Required fields (backup in case the browser check is skipped)
  if (username === "") {
    errors.push("Please enter your Roblox username.");
  } else if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    errors.push("Your Roblox username must be 3 to 20 characters and use only letters, numbers, or underscores.");
  }

  if (petSelect.value === "") {
    errors.push("Please select a pet.");
  }

  if (duration === "") {
    errors.push("Please select a borrowing duration.");
  }

  if (startDate === "") {
    errors.push("Please choose a borrowing start date.");
  }

  if (returnDate === "") {
    errors.push("Please choose a return date.");
  }

  if (purposeSelect.value === "") {
    errors.push("Please select the purpose of borrowing.");
  }

  if (!agreeCheckbox.checked) {
    errors.push("Please check the box to confirm that you understand the rules.");
  }

  // Date rules only run when both dates are filled in
  if (startDate !== "" && returnDate !== "") {
    const startDays = dateToDays(startDate);
    const returnDays = dateToDays(returnDate);
    const todayDays = dateToDays(getTodayString());

    if (startDays < todayDays) {
      errors.push("Your start date cannot be in the past. Please choose today or a later date.");
    }

    if (returnDays <= startDays) {
      errors.push("Your return date must be after your start date.");
    } else if (duration !== "") {
      // Main rule: the days between the dates must match the duration
      const daysBetween = returnDays - startDays;
      const chosenDuration = Number(duration);

      if (daysBetween !== chosenDuration) {
        const correctReturn = formatDate(daysToDateString(startDays + chosenDuration));
        errors.push(
          "Your dates are " + daysBetween + " day(s) apart, but you chose " + chosenDuration +
          " day(s). For a start date of " + formatDate(startDate) +
          ", the return date should be " + correctReturn + ". You can also change the duration to match your dates."
        );
      }
    }
  }

  return errors;
}

// Shows the error box with a list of messages
function showErrors(errors) {
  errorList.textContent = "";

  errors.forEach(function (message) {
    const item = document.createElement("li");
    item.textContent = message;
    errorList.appendChild(item);
  });

  confirmationBox.classList.add("hidden");
  errorBox.classList.remove("hidden");
  errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
  errorBox.focus({ preventScroll: true });
}

// Shows the confirmation summary (textContent keeps user input safe)
function showConfirmation() {
  const selectedPet = pets[petSelect.value];
  const days = Number(durationSelect.value);

  document.getElementById("out-username").textContent = usernameInput.value.trim();
  document.getElementById("out-pet").textContent = selectedPet.name;
  document.getElementById("out-duration").textContent = days + (days === 1 ? " day" : " days");
  document.getElementById("out-start").textContent = formatDate(startDateInput.value);
  document.getElementById("out-return").textContent = formatDate(returnDateInput.value);
  document.getElementById("out-purpose").textContent = purposeSelect.value;
  document.getElementById("out-fee").textContent = selectedPet.fee + " coins";
  document.getElementById("out-collateral").textContent = selectedPet.collateral + " coins";

  serverNote.textContent = "";
  errorBox.classList.add("hidden");
  confirmationBox.classList.remove("hidden");
  confirmationBox.scrollIntoView({ behavior: "smooth", block: "center" });
  confirmationBox.focus({ preventScroll: true });
}

// Runs when the form is submitted
form.addEventListener("submit", function (event) {
  // Stop the page from reloading
  event.preventDefault();

  const errors = validateForm();

  if (errors.length > 0) {
    showErrors(errors);   // form values stay because we never reset the form
  } else {
    showConfirmation();
  }
});

//private server button 
serverButton.addEventListener("click", function () {
  serverNote.textContent = "this button connect to a real Roblox private server.";
});

// Clear Form button: hide old messages and reset the prices
clearButton.addEventListener("click", function () {
  errorBox.classList.add("hidden");
  confirmationBox.classList.add("hidden");
  // The form fields reset first, then the prices are updated
  setTimeout(updatePrices, 0);
});


/* Image placeholders */

// Shows the real image only if the file loads. Otherwise the placeholder stays.
function setUpImage(container) {
  const image = container.querySelector(".real-image");
  const placeholder = container.querySelector(".placeholder");

  function showImage() {
    image.style.display = "block";
    placeholder.style.display = "none";
  }

  // The image may have finished loading before this script ran
  if (image.complete && image.naturalWidth > 0) {
    showImage();
  }

  image.addEventListener("load", showImage);
}

document.querySelectorAll(".image-with-fallback").forEach(setUpImage);
