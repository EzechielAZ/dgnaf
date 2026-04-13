// features/ecommerce/components/Checkout/FeexPayWidget.jsx
import { FeexPayProvider, FeexPayButton } from '@feexpay/react-sdk';
import '@feexpay/react-sdk/style.css'; // Import du style par défaut

export default function FeexPayWidget({ amount, description, orderId, customerInfo }) {
  // Récupérer les identifiants depuis les variables d'environnement
  const token = import.meta.env.VITE_FEEXPAY_TOKEN;
  const shopId = import.meta.env.VITE_FEEXPAY_ID;

  // Callback après paiement réussi ou échoué
  const handlePaymentCallback = (response) => {
    if (response?.status === 'success') {
      // Rediriger vers la page de succès
      window.location.href = `/commandes/${orderId}?payment=success`;
    } else {
      console.error('Paiement échoué', response);
      window.location.href = `/commandes/${orderId}?payment=failed`;
    }
  };

  return (
    <FeexPayProvider>
      <FeexPayButton
        token={token}
        id={shopId}
        amount={Math.round(amount)}
        description={description}
        customId={orderId}
        callback={handlePaymentCallback}
        callback_url={`${window.location.origin}/commandes/${orderId}`}
        callback_info={{
          fullname: customerInfo?.fullName,
          email: customerInfo?.email,
          phone: customerInfo?.phone,
        }}
        mode="LIVE" // ou "SANDBOX" pour les tests
        currency="XOF"
        buttonText="Payer maintenant"
        buttonClass="co-submit" // Utilise la classe CSS existante pour le style
        fields_to_hide={['email', 'full_name']}
        defaultValueField={{ country_iban: 'BJ' }}
      />
    </FeexPayProvider>
  );
}