import { zodResolver } from '@hookform/resolvers/zod';
import { addressToMedusaAddress } from '@libs/util';
import { updateCart } from '@libs/util/server/data/cart.server';
import type { ActionFunctionArgs } from 'react-router';
import { data as remixData } from 'react-router';
import { getValidatedFormData } from 'remix-hook-form';
import { z } from 'zod';
type TranslateFn = (key: string, defaultValue: string) => string;

const defaultTranslate: TranslateFn = (_key, defaultValue) => defaultValue;

/**
 * Builds the schema with localized validation messages.
 * Client components should pass the `t` from `useI18n()` so messages follow the active language;
 * the server action falls back to the default (English) messages.
 */
export const createAccountDetailsSchema = (translate: TranslateFn = defaultTranslate) => {
  const requiredFieldMessage = translate('checkout.validation.requiredField', 'This field is required');

  return z.object({
    cartId: z.string(),
    customerId: z.string().optional(),
    email: z.string().email(translate('checkout.validation.emailInvalid', 'Please enter a valid email')),
    shippingAddress: z.object({
      firstName: z.string().min(1, requiredFieldMessage),
      lastName: z.string().min(1, requiredFieldMessage),
      company: z.string().optional(),
      address1: z.string().min(1, requiredFieldMessage),
      address2: z.string().optional(),
      city: z.string().min(1, requiredFieldMessage),
      province: z.string().min(1, requiredFieldMessage),
      countryCode: z.string().min(1, requiredFieldMessage),
      postalCode: z.string().min(1, requiredFieldMessage),
      phone: z.string().min(1, requiredFieldMessage),
    }),
    shippingAddressId: z.string(),
    isExpressCheckout: z.boolean().optional(),
  });
};

export const accountDetailsSchema = createAccountDetailsSchema();

export type AccountDetailsFormData = z.infer<typeof accountDetailsSchema>;

export async function action(actionArgs: ActionFunctionArgs) {
  const { errors, data } = await getValidatedFormData<AccountDetailsFormData>(
    actionArgs.request,
    zodResolver(accountDetailsSchema),
  );

  if (errors) {
    return remixData({ errors }, { status: 400 });
  }

  const formattedShippingAddress = addressToMedusaAddress(data.shippingAddress);

  const { cart } = await updateCart(actionArgs.request, {
    email: data.email,
    shipping_address: formattedShippingAddress,
    billing_address: formattedShippingAddress,
  });

  return remixData({ cart });
}
