import React from "react";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";

export interface DonationButtonProps {
  stripeUrl: string;
}

export const DonationButton: React.FC<DonationButtonProps> = ({
  stripeUrl,
}) => {
  const handleDonation = () => {
    window.open(stripeUrl, "_blank");
  };

  return (
    <Button
      className="botao-linha"
      variant="outline"
      onClick={handleDonation}
    >
      <Heart className="w-4 h-4" />
      Apoiar o Projeto
    </Button>
  );
};
