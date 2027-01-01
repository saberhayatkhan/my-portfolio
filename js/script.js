/*
  CSC 337 - Assignment 2
  Shared JavaScript file for all four portfolio pages.
  We will add the required features here step by step.
*/

document.addEventListener("DOMContentLoaded", () => {
  // Assignment 2 features will be added here.
});

document.addEventListener("DOMContentLoaded", function () { document.querySelectorAll("a[href^=http]").forEach(function (a) { a.target = "_blank"; a.rel = "noopener noreferrer"; }); });

document.addEventListener("DOMContentLoaded", function () { document.querySelectorAll("img, iframe").forEach(function (el) { el.setAttribute("loading", "lazy"); }); });
