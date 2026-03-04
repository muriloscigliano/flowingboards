export const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

export const formatPrice = (value: number) => brlFormatter.format(value);

export const formatInstallment = (value: number, count = 6) =>
  `${count}x de ${formatPrice(value / count)}`;

export const formatPixPrice = (value: number) => formatPrice(value * 0.95);

export const percentOff = (regularPrice: number | null, salePrice: number) => {
  if (!regularPrice || regularPrice <= salePrice) {
    return 0;
  }

  return Math.round(((regularPrice - salePrice) / regularPrice) * 100);
};

export const moneyToCents = (value: number) => Math.round(value * 100);

export const centsToMoney = (value: number | null) => {
  if (value === null || value === undefined) {
    return null;
  }

  return value / 100;
};
