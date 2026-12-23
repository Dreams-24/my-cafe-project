function toggleText() {
    const shortText = document.getElementById('shortText');
    const longText = document.getElementById('longText');
    const button = document.getElementById('learnMoreBtn');

    if (shortText.style.display !== "none") {
        shortText.style.display = "none";
        longText.style.display = "block";
        button.textContent = "Show less";
    } else {
        shortText.style.display = "block";
        longText.style.display = "none";
        button.textContent = 'Learn more';
    }
}


function toggleText2() {
    const shortText2 = document.getElementById('shortText2');
    const longText2 = document.getElementById('longText2');
    const button = document.getElementById('learnMoreBtn2');

    if (shortText2.style.display !== "none") {
        shortText2.style.display = "none";
        longText2.style.display = "block";
        button.textContent = "Show less";
    } else {
        shortText2.style.display = "block";
        longText2.style.display = "none";
        button.textContent = 'Learn more';
    }
}
