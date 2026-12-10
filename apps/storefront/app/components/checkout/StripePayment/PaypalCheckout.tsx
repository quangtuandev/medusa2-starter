
import { Alert } from "@app/components/common/alert";
import { Button } from "@app/components/common/buttons";
import { useCheckout } from "@app/hooks/useCheckout";
import { useI18n } from "@app/hooks/useI18n";
import { Address } from "@libs/types";
import { expressCheckoutClient } from "@libs/util/checkout/express-checkout-client";
import { StoreCart } from "@medusajs/types";
import { PayPalButtons, PayPalScriptProvider, ReactPayPalScriptOptions } from "@paypal/react-paypal-js";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";

export default function PaypalCheckout({ cart }: { cart: StoreCart }) {
  const navigate = useNavigate();
  const { paymentProviders } = useCheckout();
  const { t } = useI18n();
  const [errorState, setErrorState] = useState<{ title: string; description: string } | null>(null);
  const [currentCart, setCurrentCart] = useState<StoreCart>(cart);

  const isPaypalAvailable = useMemo(() => {
    return paymentProviders?.some((p) => p.id?.includes("paypal"));
  }, [paymentProviders]);

  useEffect(() => {
    setCurrentCart(cart);
  }, [cart]);

  if (!currentCart || !isPaypalAvailable) return null;

  const handlePaypalCheckout = async () => {
    try {
      const [updatedCartRes, updateError] = await expressCheckoutClient.update({
        cartId: currentCart.id,
        complete: false,
      });

      if (updateError) {
        setErrorState({ title: t('checkout.paypal.errorUpdatingAccount'), description: updateError.message });
        return;
      }

      const updatedCart = updatedCartRes.cart;


      const captureLink = updatedCart.payment_collection?.payment_sessions?.[0]?.data?.links?.find((link: any) => link.rel === 'approve');
      if (captureLink) {

        await window.open(captureLink.href, '_blank') as Window;
      }

      // const [checkoutRes, checkoutError] = await expressCheckoutClient.update({
      //   cartId: updatedCart.id,
      //   complete: true,
      // });

      // if (checkoutError) {
      //   setErrorState({ title: t('checkout.paypal.paymentFailed'), description: checkoutError.message });
      //   return;
      // }

      // const { order } = checkoutRes;
      // if (!order) {
      //   setErrorState({ title: t('checkout.paypal.paymentFailed'), description: t('checkout.paypal.errorCompleteCheckout') });
      //   return;
      // }

      // navigate(`/checkout/success?order_id=${order.id}`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : t('checkout.paypal.errorSubmitPayment');
      setErrorState({ title: t('checkout.paypal.paymentFailed'), description: message });
    }
  };

  return (
    <>
      <h2 className="text-2xl font-bold text-gray-900">{t('checkout.paypal.expressCheckout')}</h2>
      {errorState ? (
        <Alert type="error" title={errorState.title} className="mt-4">
          {errorState.description}
        </Alert>
      ) : null}
      <div className="py-4 relative z-0">
        <Button variant="primary" onClick={handlePaypalCheckout}>
          {t('checkout.paypal.payWithPaypal')}
        </Button>
      </div>
    </>
  );
}