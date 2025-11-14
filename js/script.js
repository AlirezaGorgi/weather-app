const selectedUnits = {
  temperature: null,
  wind: null,
  precipitation: null,
};

const unitOptions = document.querySelectorAll(".drop-desc");

unitOptions.forEach((option) => {
  option.addEventListener("click", () => {
    const section = option.closest("li").dataset.type;
    const isAlreadySelected = selectedUnits[section] === option;

    // پاک کردن checkmark از تمام گزینه‌های همون بخش
    document.querySelectorAll(`.drop-desc`).forEach((opt) => {
      if (opt.closest("li").dataset.type === section) {
        const img = opt.querySelector("img.checkmark");
        if (img) img.remove();
      }
    });

    if (!isAlreadySelected) {
      // اضافه کردن checkmark داخل همان <a>
      const check = document.createElement("img");
      check.src = "./images/icon-checkmark.svg";
      check.classList.add("checkmark");
      check.style.width = "16px";
      check.style.height = "16px";
      check.style.marginLeft = "auto"; // میره ته آیتم، داخل خودش
      check.style.display = "inline-block";
      option.appendChild(check);

      selectedUnits[section] = option;
    } else {
      selectedUnits[section] = null;
    }

    console.log({
      temperature: selectedUnits.temperature?.textContent.trim() || null,
      wind: selectedUnits.wind?.textContent.trim() || null,
      precipitation: selectedUnits.precipitation?.textContent.trim() || null,
    });
  });
});

// مدیریت Switch to Imperial
const switchBtn = document.querySelector(".dropdown-switch");
switchBtn.addEventListener("click", () => {
  if (switchBtn.textContent.includes("Imperial")) {
    switchBtn.textContent = "Switch to Metric";
  } else {
    switchBtn.textContent = "Switch to Imperial";
  }
  console.log("Switch toggled:", switchBtn.textContent);
});
