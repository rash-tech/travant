// Chip toggle
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => chip.classList.toggle('active'));
});

// Auto-dismiss flash messages after 4s
setTimeout(() => {
  document.querySelectorAll('.flash').forEach(f => f.remove());
}, 4000);

// Smooth page fade-in
document.body.style.opacity = '0';
document.body.style.transition = 'opacity 0.25s ease';
window.addEventListener('load', () => { document.body.style.opacity = '1'; });
