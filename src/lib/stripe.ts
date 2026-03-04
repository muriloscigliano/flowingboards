import Stripe from 'stripe';

let stripeInstance: Stripe | null = null;

export const isStripeConfigured = () => Boolean(process.env.STRIPE_SECRET_KEY);

export const getStripe = () => {
  const key = process.env.STRIPE_SECRET_KEY;

  if (!key) {
    throw new Error('STRIPE_SECRET_KEY is not configured.');
  }

  if (!stripeInstance) {
    stripeInstance = new Stripe(key);
  }

  return stripeInstance;
};

export const getCheckoutPaymentMethods = () => {
  const methods: Stripe.Checkout.SessionCreateParams.PaymentMethodType[] = ['card'];

  if ((process.env.STRIPE_ENABLE_PIX ?? 'true') !== 'false') {
    methods.push('pix');
  }

  return methods;
};
