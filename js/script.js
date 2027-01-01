/* CSC 337 Assignment 2 - plain JavaScript only */
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-toggle');
  const savedTheme = localStorage.getItem('portfolio-theme');
  const systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = savedTheme || (systemDark ? 'dark' : 'light');
  updateThemeButton();

  function updateThemeButton() {
    if (!themeButton) return;
    const dark = root.dataset.theme === 'dark';
    themeButton.textContent = dark ? '☀ Light mode' : '🌙 Dark mode';
    themeButton.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }
  themeButton?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('portfolio-theme', root.dataset.theme);
    updateThemeButton();
  });

  const menuButton = document.querySelector('.menu-toggle');
  const navList = document.querySelector('.nav-list');
  menuButton?.addEventListener('click', () => {
    const isOpen = navList.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.textContent = isOpen ? '✕ Close' : '☰ Menu';
  });
  navList?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    navList.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    if (menuButton) menuButton.textContent = '☰ Menu';
  }));

  // Modern add-on 1: reveal sections as they enter the viewport.
  const revealItems = document.querySelectorAll('main > section, main .card, .post, .video-card');
  if ('IntersectionObserver' in window) {
    revealItems.forEach(item => item.classList.add('reveal'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('is-visible'));
  }

  // Modern add-on 2: back-to-top button.
  const topButton = document.querySelector('.back-to-top');
  if (topButton) {
    const showTopButton = () => topButton.classList.toggle('show', window.scrollY > 350);
    window.addEventListener('scroll', showTopButton, { passive: true });
    showTopButton();
    topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // Contact page: live form validation and review wall.
  const form = document.querySelector('#review-form');
  if (!form) return;

  const nameInput = document.querySelector('#review-name');
  const emailInput = document.querySelector('#review-email');
  const commentInput = document.querySelector('#review-comment');
  const counter = document.querySelector('#comment-counter');
  const ratingInputs = [...document.querySelectorAll('input[name="rating"]')];
  const consentInput = document.querySelector('#review-consent');
  const reviewsContainer = document.querySelector('#reviews-list');
  const countLabel = document.querySelector('#review-count');
  const successMessage = document.querySelector('#form-success');
  const storageKey = 'saber-portfolio-reviews';

  const getReviews = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  function showError(input, message) {
    const field = input.closest('.form-field');
    const error = field?.querySelector('.error-message');
    if (error) error.textContent = message;
    input.classList.toggle('invalid', Boolean(message));
    input.classList.toggle('valid', !message);
    input.setAttribute('aria-invalid', String(Boolean(message)));
    return !message;
  }

  function validateName() {
    const value = nameInput.value.trim();
    return showError(nameInput, value.length < 3 || !/^[A-Za-z ]+$/.test(value)
      ? 'Enter at least 3 characters using letters and spaces only.' : '');
  }
  function validateEmail() {
    const value = emailInput.value.trim();
    return showError(emailInput, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      ? '' : 'Enter a valid email address, for example name@example.com.');
  }
  function validateRating() {
    const selected = ratingInputs.some(input => input.checked);
    const error = document.querySelector('#rating-error');
    error.textContent = selected ? '' : 'Please select a rating from 1 to 5.';
    ratingInputs.forEach(input => input.setAttribute('aria-invalid', String(!selected)));
    return selected;
  }
  function validateComment() {
    const length = commentInput.value.trim().length;
    counter.textContent = `${commentInput.value.length}/200 characters`;
    return showError(commentInput, length < 10 || length > 200
      ? 'Comment must contain 10 to 200 characters.' : '');
  }
  function validateConsent() {
    const error = document.querySelector('#consent-error');
    error.textContent = consentInput.checked ? '' : 'Please agree before showing your review on this page.';
    return consentInput.checked;
  }

  nameInput.addEventListener('input', validateName);
  emailInput.addEventListener('input', validateEmail);
  commentInput.addEventListener('input', validateComment);
  ratingInputs.forEach(input => input.addEventListener('change', validateRating));
  consentInput.addEventListener('change', validateConsent);
  commentInput.dispatchEvent(new Event('input'));

  function renderReviews() {
    const reviews = getReviews().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    reviewsContainer.replaceChildren();
    countLabel.textContent = `${reviews.length} review${reviews.length === 1 ? '' : 's'}`;
    if (!reviews.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-reviews';
      empty.textContent = 'No reviews yet. Be the first to share your feedback!';
      reviewsContainer.appendChild(empty);
      return;
    }
    reviews.forEach(review => {
      const article = document.createElement('article');
      article.className = 'review-card';
      const heading = document.createElement('h3');
      heading.textContent = review.name;
      const stars = document.createElement('p');
      stars.className = 'review-stars';
      stars.textContent = `${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)} (${review.rating}/5)`;
      const comment = document.createElement('p');
      comment.textContent = review.comment;
      const date = document.createElement('time');
      date.dateTime = review.createdAt;
      date.textContent = new Date(review.createdAt).toLocaleString();
      article.append(heading, stars, comment, date);
      reviewsContainer.appendChild(article);
    });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    successMessage.textContent = '';
    const valid = [validateName(), validateEmail(), validateRating(), validateComment(), validateConsent()].every(Boolean);
    if (!valid) return;
    const review = {
      name: nameInput.value.trim(),
      rating: Number(ratingInputs.find(input => input.checked).value),
      comment: commentInput.value.trim(),
      createdAt: new Date().toISOString()
    };
    const reviews = getReviews();
    reviews.push(review);
    localStorage.setItem(storageKey, JSON.stringify(reviews));
    renderReviews();
    form.reset();
    [nameInput, emailInput, commentInput].forEach(input => {
      input.classList.remove('valid', 'invalid');
      input.removeAttribute('aria-invalid');
    });
    document.querySelectorAll('.error-message').forEach(error => error.textContent = '');
    counter.textContent = '0/200 characters';
    successMessage.textContent = 'Thank you! Your review has been added successfully.';
  });

  document.querySelector('#clear-reviews')?.addEventListener('click', () => {
    if (getReviews().length && window.confirm('Are you sure you want to clear all reviews from this browser?')) {
      localStorage.removeItem(storageKey);
      renderReviews();
      successMessage.textContent = 'All reviews have been cleared from this browser.';
    }
  });
  renderReviews();
});
