export const formatINR = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

export const calcDiscountPercent = (base, discount) => {
  if (!base || base <= discount) return 0;
  return Math.round(((base - discount) / base) * 100);
};