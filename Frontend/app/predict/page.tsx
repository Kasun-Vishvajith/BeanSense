import PredictionForm from "@/components/PredictionForm";

export const metadata = {
  title: "Predict | BeanSense",
  description: "Enter 7 bean measurements to predict the dry bean variety.",
};

export default function PredictPage() {
  return (
    <div className="page predict-page">
      <div className="page-header">
        <h1>Predict Bean Variety</h1>
        <p>
          Enter the 7 morphological shape measurements below or select a sample bean preset.
          The model will calculate per-class confidence scores in real time.
        </p>
      </div>

      <PredictionForm />
    </div>
  );
}
