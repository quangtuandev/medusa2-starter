import { useI18n } from '@app/hooks/useI18n';
import { CustomPaymentSession } from '@libs/types';
import { FC, PropsWithChildren } from 'react';
import { CompleteCheckoutForm } from '../CompleteCheckoutForm';

export interface ManualPaymentProps extends PropsWithChildren {
  isActiveStep: boolean;
  paymentMethods: CustomPaymentSession[];
}

export const ManualPayment: FC<ManualPaymentProps> = (props) => {
  const { t } = useI18n();

  return (
    <CompleteCheckoutForm
      providerId="pp_system_default"
      id="TestPaymentForm"
      submitMessage={t('checkout.completeOrder')}
      className="mt-4"
      {...props}
    />
  );
};
