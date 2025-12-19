document.addEventListener("DOMContentLoaded", () => {
  const deleteLinks = document.querySelectorAll(
    'a[href*="/delete"]'
  );

  deleteLinks.forEach(link => {
    link.addEventListener("click", e => {
      const confirmDelete = confirm(
        "Are you sure you want to delete this item?"
      );
      if (!confirmDelete) {
        e.preventDefault();
      }
    });
  });
});
