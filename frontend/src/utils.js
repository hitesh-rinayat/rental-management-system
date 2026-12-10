export const rupees = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const NO_IMAGE = 'https://placehold.co/600x400?text=No+photo';